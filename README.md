# [<img src="https://s3.vpndetection.io/vpndetection-public/brand/mark.svg" alt="VPNDetection" height="28"/>](https://vpndetection.io/?utm_source=readme&utm_medium=referral&utm_campaign=n8n-plugin) VPNDetection n8n Node

[![npm](https://img.shields.io/npm/v/n8n-nodes-vpndetection)](https://www.npmjs.com/package/n8n-nodes-vpndetection)
[![license](https://img.shields.io/github/license/vpndetection-io/n8n-plugin)](LICENSE)

The official [VPNDetection](https://vpndetection.io/?utm_source=readme&utm_medium=referral&utm_campaign=n8n-plugin) node for [n8n](https://n8n.io).

It looks up an IP address in a workflow, and works with no key.

n8n has verified it: [VPNDetection on n8n](https://n8n.io/integrations/vpndetection/).

## Getting Started

In n8n, click + in the editor's top right to open the nodes panel, search for VPNDetection, and install the one marked verified. Then add it to a workflow like any other node.

![Installing the VPNDetection node from n8n's nodes panel](assets/install.gif)

Settings > Community Nodes takes it too, as `n8n-nodes-vpndetection`, and self-hosted n8n can also take it with `npm install --legacy-peer-deps n8n-nodes-vpndetection` in `~/.n8n/nodes`: without that flag, npm also installs n8n's own `n8n-workflow`, whose native module fails to build in n8n's Docker image.

## Operations

| Resource | Operation | Answers |
|---|---|---|
| IP Address | Look Up | Whether it's Tor or a relay, its country and network, and whether it's a VPN on only some lookups with no key; the VPN flag on every lookup with a free key, and the rest of your plan's fields with a paid one |

Each answer is the API's JSON as is, one item per input item. The node is usable as a tool by n8n's AI Agent.

Once your organization's quota is used up, a lookup with a key fails with the API's own message until the quota resets, as does any lookup the API refuses. An item with no address fails too, and so does a lookup with no answer after 2.5 seconds, which the **Timeout** option changes. With Continue On Fail on, the item holds the `error` instead and the rest still run. With its error output on, the item goes there.

## Example Workflow

Paste this into an n8n canvas: a manual trigger, then the VPNDetection node looking up `8.8.8.8` with no key.

```json
{
  "nodes": [
    {"name": "When clicking 'Execute workflow'", "type": "n8n-nodes-base.manualTrigger", "typeVersion": 1, "position": [0, 0], "parameters": {}},
    {"name": "VPNDetection", "type": "n8n-nodes-vpndetection.vpnDetection", "typeVersion": 1, "position": [220, 0],
     "parameters": {"resource": "ip", "operation": "lookup", "ip": "8.8.8.8"}}
  ],
  "connections": {
    "When clicking 'Execute workflow'": {"main": [[{"node": "VPNDetection", "type": "main", "index": 0}]]}
  }
}
```

## Credentials

Authentication defaults to None, which needs no account. A free key from the [console](https://app.vpndetection.io/?utm_source=readme&utm_medium=referral&utm_campaign=n8n-plugin), with no card, keeps the VPN flag on every lookup, on your organization's quota, and a paid plan answers more fields, at the volume you need ([pricing](https://vpndetection.io/pricing?utm_source=readme&utm_medium=referral&utm_campaign=n8n-plugin)). Set Authentication to API Key and create a VPNDetection API credential with the key, with the Lookups scope. The credential's test checks the key without spending a lookup. Using the API means accepting VPNDetection's [terms](https://vpndetection.io/terms?utm_source=readme&utm_medium=referral&utm_campaign=n8n-plugin) and [privacy policy](https://vpndetection.io/privacy?utm_source=readme&utm_medium=referral&utm_campaign=n8n-plugin).

## Compatibility

Tested with n8n 3.7.0 (`scripts/e2e.sh`, which runs the node inside n8n's own image).

## Development

`scripts/e2e.sh` builds and lints the node and runs its workflows in `e2e/` against the API, all in Docker. With `VPNDETECTION_KEY` set it also runs the keyed one, and two run against a stand-in for the API.

## Other Integrations

There are official VPNDetection client libraries available for many languages including PHP, Python, Go, Java, and Ruby. See our GitHub at https://github.com/vpndetection-io for more.

## About VPNDetection

VPN Detection API: Accurate anonymity detection identifying VPNs, residential proxies, hosting servers, Tor nodes, CDNs, relays and more.

[<picture><source media="(prefers-color-scheme: dark)" srcset="https://s3.vpndetection.io/vpndetection-public/brand/logo-dark.svg"><img src="https://s3.vpndetection.io/vpndetection-public/brand/logo.svg" alt="VPNDetection" height="40"/></picture>](https://vpndetection.io/?utm_source=readme&utm_medium=referral&utm_campaign=n8n-plugin)

## License

This project is licensed under the [MIT License](LICENSE).
