import type {
    IAuthenticateGeneric,
    Icon,
    ICredentialTestRequest,
    ICredentialType,
    INodeProperties,
} from 'n8n-workflow';

export class VpnDetectionApi implements ICredentialType {
    name = 'vpnDetectionApi';

    displayName = 'VPNDetection API';

    icon: Icon = { light: 'file:vpndetection.svg', dark: 'file:vpndetection.svg' };

    documentationUrl = 'https://github.com/vpndetection-io/n8n-plugin?tab=readme-ov-file#credentials';

    properties: INodeProperties[] = [
        {
            displayName: 'API Key',
            name: 'apiKey',
            type: 'string',
            typeOptions: { password: true },
            default: '',
            required: true,
            description: 'An API key from the <a href="https://app.vpndetection.io">VPNDetection console</a>, with the ' +
                'IP lookup permission. A free key, with no card, keeps the VPN flag. ' +
                '<a href="https://vpndetection.io/terms">Terms</a> and ' +
                '<a href="https://vpndetection.io/privacy">privacy</a>.',
        },
    ];

    authenticate: IAuthenticateGeneric = {
        type: 'generic',
        properties: {
            headers: {
                Authorization: '=Bearer {{$credentials.apiKey}}',
            },
        },
    };

    // The entitlement answers 401 for a key that is not one, and names the plan
    // behind one that is, without spending a lookup.
    test: ICredentialTestRequest = {
        request: {
            baseURL: 'https://api.vpndetection.io',
            url: '/api/v1/entitlement',
            method: 'GET',
        },
    };
}
