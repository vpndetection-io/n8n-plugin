import type {
    IDataObject,
    IExecuteFunctions,
    IHttpRequestOptions,
    INodeExecutionData,
    INodeType,
    INodeTypeDescription,
    JsonObject,
} from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';

import { version } from '../../package.json';

const BASE_URL = 'https://api.vpndetection.io';
// Brand first, as every VPNDetection client names itself, so the API's usage counts the node's lookups.
const USER_AGENT = `vpndetection-n8n/${version}`;

// The API answers a used-up quota with a 429. An answer that says `cap_reached: true` means the same and may lack
// fields, so it fails the item too, and a workflow built on those fields never runs on without them.
const CAPPED = 'Your organization\'s quota is used up';
const CAPPED_DESCRIPTION = 'Lookups answer again when it resets.';

const NOTHING = 'Nothing to look up';

// Long enough for any answer, and short enough that a sign-up form waiting on the workflow isn't held up.
const TIMEOUT_MS = 2500;

// The API's paths hold more than addresses: `myip` answers for whoever asks, which here is the n8n server. What
// passes this and is no address, the API refuses.
const ADDRESS = /^(?=.*[.:])[\da-f.:]+(%\S+)?$/i;

type Resource = 'ip';

const AUTHENTICATIONS = [
    {
        name: 'None',
        value: 'none',
        description: 'Tor, relay, country and network, and the VPN flag on only some lookups',
    },
    {
        name: 'API Key',
        value: 'apiKey',
        description: 'Every field your plan includes. A free key keeps the VPN flag.',
    },
];

export class VpnDetection implements INodeType {
    description: INodeTypeDescription = {
        displayName: 'VPNDetection',
        name: 'vpnDetection',
        icon: { light: 'file:vpndetection.svg', dark: 'file:vpndetection.svg' },
        group: ['transform'],
        version: [1, 2],
        defaultVersion: 2,
        subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
        description: 'Look up an IP address in VPNDetection',
        defaults: {
            name: 'VPNDetection',
        },
        inputs: [NodeConnectionTypes.Main],
        outputs: [NodeConnectionTypes.Main],
        usableAsTool: true,
        credentials: [
            {
                name: 'vpnDetectionApi',
                required: true,
                displayOptions: { show: { authentication: ['apiKey'] } },
            },
        ],
        properties: [
            // n8n saves only what differs from a default, so a workflow of version 1 left on None holds no
            // value here, and has to go on finding None.
            {
                displayName: 'Authentication',
                name: 'authentication',
                type: 'options',
                displayOptions: { show: { '@version': [1] } },
                options: AUTHENTICATIONS,
                default: 'none',
            },
            {
                displayName: 'Authentication',
                name: 'authentication',
                type: 'options',
                displayOptions: { show: { '@version': [2] } },
                options: AUTHENTICATIONS,
                default: 'apiKey',
            },
            {
                displayName: 'Resource',
                name: 'resource',
                type: 'options',
                noDataExpression: true,
                options: [
                    { name: 'IP Address', value: 'ip' },
                ],
                default: 'ip',
            },
            {
                displayName: 'Operation',
                name: 'operation',
                type: 'options',
                noDataExpression: true,
                displayOptions: { show: { resource: ['ip'] } },
                options: [
                    {
                        name: 'Look Up',
                        value: 'lookup',
                        description: 'Look up an IPv4 or IPv6 address',
                        action: 'Look up an IP address',
                    },
                ],
                default: 'lookup',
            },
            {
                displayName: 'IP Address',
                name: 'ip',
                type: 'string',
                required: true,
                default: '',
                placeholder: 'e.g. 8.8.8.8',
                description: 'The IPv4 or IPv6 address to look up',
                displayOptions: { show: { resource: ['ip'] } },
            },
            {
                displayName: 'Options',
                name: 'options',
                type: 'collection',
                placeholder: 'Add option',
                default: {},
                options: [
                    {
                        displayName: 'Timeout',
                        name: 'timeout',
                        type: 'number',
                        typeOptions: { minValue: 1 },
                        default: TIMEOUT_MS,
                        description: 'How many milliseconds to wait for the answer before the item fails',
                    },
                ],
            },
        ],
    };

    async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
        const items = this.getInputData();
        const out: INodeExecutionData[] = [];
        for (let i = 0; i < items.length; i++) {
            const resource = this.getNodeParameter('resource', i) as Resource;
            // An expression that finds nothing gives null or undefined, whatever the field's type.
            const value = String(this.getNodeParameter(resource, i) ?? '').trim();
            if (value === '') {
                if (this.continueOnFail()) {
                    out.push({ json: { error: NOTHING }, pairedItem: { item: i } });
                    continue;
                }
                throw new NodeOperationError(this.getNode(), NOTHING, { itemIndex: i });
            }
            if (resource === 'ip' && !ADDRESS.test(value)) {
                const message = `"${value}" is not an IP address`;
                if (this.continueOnFail()) {
                    out.push({ json: { error: message }, pairedItem: { item: i } });
                    continue;
                }
                throw new NodeOperationError(this.getNode(), message, { itemIndex: i });
            }
            const timeout = Number(this.getNodeParameter('options.timeout', i, TIMEOUT_MS));
            const options: IHttpRequestOptions = {
                method: 'GET',
                url: BASE_URL + lookupPath(resource, value),
                headers: { 'User-Agent': USER_AGENT },
                json: true,
                timeout: timeout > 0 ? timeout : TIMEOUT_MS,
            };
            let answer: IDataObject;
            try {
                answer = this.getNodeParameter('authentication', i) === 'apiKey'
                    ? await this.helpers.httpRequestWithAuthentication.call(this, 'vpnDetectionApi', options)
                    : await this.helpers.httpRequest(options);
            } catch (error) {
                const message = apiMessage(error);
                if (this.continueOnFail()) {
                    out.push({ json: { error: message ?? (error as Error).message }, pairedItem: { item: i } });
                    continue;
                }
                throw new NodeApiError(this.getNode(), error as JsonObject, {
                    itemIndex: i,
                    ...(message === undefined ? {} : { message: message }),
                });
            }
            if (answer.cap_reached === true) {
                if (this.continueOnFail()) {
                    // n8n sends an item to the error output only when it holds nothing beside `error` and `details`.
                    const held = this.getNode().onError === 'continueErrorOutput' ? 'details' : 'result';
                    out.push({ json: { error: CAPPED, [held]: answer }, pairedItem: { item: i } });
                    continue;
                }
                throw new NodeOperationError(this.getNode(), CAPPED, {
                    itemIndex: i,
                    description: CAPPED_DESCRIPTION,
                });
            }
            out.push({ json: answer, pairedItem: { item: i } });
        }
        return [out];
    }
}

// The API's own words for a refusal, its body's `error`, which say what to do (add a key, wait, fix the
// address) where n8n's headline for the status alone does not.
function apiMessage(error: unknown): string | undefined {
    const e = error as { response?: { body?: unknown; data?: unknown }; cause?: { response?: { data?: unknown } } };
    for (const body of [e.response?.body, e.response?.data, e.cause?.response?.data]) {
        const parsed = typeof body === 'string' ? safeJson(body) : body;
        const text = (parsed as { error?: unknown } | undefined)?.error;
        if (typeof text === 'string' && text !== '') {
            return text;
        }
    }
    return undefined;
}

function safeJson(text: string): unknown {
    try {
        return JSON.parse(text);
    } catch {
        return undefined;
    }
}

function lookupPath(resource: Resource, value: string): string {
    const escaped = encodeURIComponent(value);
    return `/${escaped}`;
}
