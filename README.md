# [<img src="https://s3.vpndetection.io/vpndetection-public/brand/mark.svg" alt="VPNDetection" height="28"/>](https://vpndetection.io/?utm_source=readme&utm_medium=referral&utm_campaign=n8n-plugin) VPNDetection n8n Node

[![npm](https://img.shields.io/npm/v/n8n-nodes-vpndetection)](https://www.npmjs.com/package/n8n-nodes-vpndetection)
[![license](https://img.shields.io/github/license/vpndetection-io/n8n-plugin)](LICENSE)

Look an IP address up in an [n8n](https://n8n.io) workflow and branch on what it hides: a VPN, Tor, a proxy or a relay. n8n's AI Agent can use it too. n8n has checked and verified this [VPNDetection](https://vpndetection.io/?utm_source=readme&utm_medium=referral&utm_campaign=n8n-plugin) node, and lists it [among its integrations](https://n8n.io/integrations/vpndetection/).

## Getting Started

In the editor, press **+**, search for VPNDetection, and install the one marked verified.

![Installing the VPNDetection node from n8n's nodes panel](assets/install.gif)

Then give it a key, as below. Before 0.3.0 the node started out on no account at all, and after a few lookups its answers no longer said whether an address is a VPN's.

## Credentials

Open the node and create a credential with a key from [our console](https://app.vpndetection.io/api/keys?utm_source=readme&utm_medium=referral&utm_campaign=n8n-plugin). A free one, with no card, answers for VPNs, Tor and relays. The key needs the **IP lookup** permission, which the `Default` key of a new account has, and testing the credential uses none of your quota.

If **Authentication** is on **None**, change it to **API Key** first. A node added before 0.3.0 stays the way it was, so look at those in your older workflows too.

## Sort demo requests by what they came through

A form on your site asks for a demo of your product, and by Friday the sales team has called eleven people who don't exist. This workflow sorts the next ones before anybody picks up the phone. Copy it, paste it onto an empty canvas, choose your credential in the VPNDetection node, and execute it:

```json
{
  "nodes": [
    {"name": "Start", "type": "n8n-nodes-base.manualTrigger", "typeVersion": 1, "position": [0, 0], "parameters": {}},
    {"name": "Demo requests", "type": "n8n-nodes-base.code", "typeVersion": 2, "position": [200, 0],
     "parameters": {"jsCode": "return [\n  { json: { email: 'ana@example.com', ip: '140.232.188.18' } },\n  { json: { email: 'ben@example.com', ip: '171.25.193.25' } },\n  { json: { email: 'cho@example.com', ip: '193.138.218.74' } },\n  { json: { email: 'dia@example.com', ip: '129.132.19.216' } },\n];"}},
    {"name": "VPNDetection", "type": "n8n-nodes-vpndetection.vpnDetection", "typeVersion": 1, "position": [400, 0], "onError": "continueErrorOutput",
     "parameters": {"authentication": "apiKey", "ip": "={{ $json.ip }}"}},
    {"name": "Behind what?", "type": "n8n-nodes-base.switch", "typeVersion": 3.2, "position": [600, -100],
     "parameters": {"mode": "expression", "numberOutputs": 4,
       "output": "={{ $json.is_relay ? 0 : $json.is_tor ? 1 : $json.is_vpn ? 2 : $json.is_vpn === false ? 0 : 3 }}"}},
    {"name": "Allow", "type": "n8n-nodes-base.set", "typeVersion": 3.4, "position": [850, -300],
     "parameters": {"assignments": {"assignments": [
       {"name": "email", "type": "string", "value": "={{ $('Demo requests').item.json.email }}"}, {"name": "outcome", "type": "string", "value": "allow"}]}}},
    {"name": "Refuse", "type": "n8n-nodes-base.set", "typeVersion": 3.4, "position": [850, -150],
     "parameters": {"assignments": {"assignments": [
       {"name": "email", "type": "string", "value": "={{ $('Demo requests').item.json.email }}"}, {"name": "outcome", "type": "string", "value": "refuse"}]}}},
    {"name": "Ask", "type": "n8n-nodes-base.set", "typeVersion": 3.4, "position": [850, 0],
     "parameters": {"assignments": {"assignments": [
       {"name": "email", "type": "string", "value": "={{ $('Demo requests').item.json.email }}"}, {"name": "outcome", "type": "string", "value": "ask"}]}}},
    {"name": "Record", "type": "n8n-nodes-base.set", "typeVersion": 3.4, "position": [850, 150],
     "parameters": {"assignments": {"assignments": [
       {"name": "email", "type": "string", "value": "={{ $('Demo requests').item.json.email }}"}, {"name": "outcome", "type": "string", "value": "record"}]}}}
  ],
  "connections": {
    "Start": {"main": [[{"node": "Demo requests", "type": "main", "index": 0}]]},
    "Demo requests": {"main": [[{"node": "VPNDetection", "type": "main", "index": 0}]]},
    "VPNDetection": {"main": [[{"node": "Behind what?", "type": "main", "index": 0}], [{"node": "Record", "type": "main", "index": 0}]]},
    "Behind what?": {"main": [
      [{"node": "Allow", "type": "main", "index": 0}], [{"node": "Refuse", "type": "main", "index": 0}],
      [{"node": "Ask", "type": "main", "index": 0}], [{"node": "Record", "type": "main", "index": 0}]]}
  }
}
```

Four made-up requests go in, and each comes out with an outcome:

| Who | Address | Came through | Outcome |
| --- | --- | --- | --- |
| ana | `140.232.188.18` | Zscaler, a company gateway | `allow` |
| ben | `171.25.193.25` | a Tor node | `refuse` |
| cho | `193.138.218.74` | Mullvad, a VPN | `ask`: send a link to that email, and call once it's clicked |
| dia | `129.132.19.216` | nothing, she's at a university in Zürich | `allow` |

The relay comes first in the expression because Ana is at work, behind the same gateway as everybody in her company, and she is the call your sales team wants. Someone on an iPhone with iCloud Private Relay goes the same way.

To use it for real, put your own trigger in the place of `Start` and `Demo requests`, and change that name in the four last nodes. They need it to fetch the email, since the lookup hands on its own answer and not your form's fields. After a Webhook node the address is `{{ $json.body.ip }}` and the email `{{ $('Webhook').item.json.body.email }}`.

What the node hands on is the API's answer as it stands, so the address's country and network are in it too, on a free key as well ([every field](https://docs.vpndetection.io/api?utm_source=readme&utm_medium=referral&utm_campaign=n8n-plugin)).

**Send the address in the body of your webhook.** n8n knows only who called n8n. When that is your website's server, the `x-forwarded-for` among the headers is your server's own, and when it's a browser, the visitor can have a hand in it.

## A missing answer isn't a no

A lookup can fail: the quota is used, the key was revoked, a row has no address. The node's **On Error**, under **Settings**, is on **Continue (using error output)** in this workflow, so such a request goes to `Record` with the reason beside it:

```json
{ "email": "ana@example.com", "ip": "140.232.188.18", "error": "invalid API key" }
```

Left at **Stop Workflow**, one bad row stops them all.

The expression in `Behind what?` lets Dia in for `is_vpn === false`, not for want of a `true`. Everything it can't place goes to `Record`. Keep that if you rebuild it with the Switch's own rules, whose "is false" also takes a field that isn't there. Otherwise a request that nobody looked up walks in with the clean ones, and before 0.2.0 this node could send you some: one row without an address, and all the others came through without their answers. n8n's panel installs the version n8n has verified, which can be older than [the newest on npm](https://www.npmjs.com/package/n8n-nodes-vpndetection).

Hosting networks and proxies take [a paid plan that covers them](https://vpndetection.io/pricing?utm_source=readme&utm_medium=referral&utm_campaign=n8n-plugin). On a free key those fields aren't in the answer, and a branch on `is_dcproxy` stays empty for good. When you add one, test it after the relay.

## Give it to an AI Agent

Attach VPNDetection to the **Tool** input of an AI Agent, give it the key as above, and press **Let the model define this parameter** beside **IP Address**. Then hand the agent this morning's sign-ups and ask which are worth a second look. Put one line in its system message: a field that is missing from an answer was not checked, so say so and don't guess.

## What you can set

| Setting | What it takes |
| --- | --- |
| **Authentication** | **API Key**, where a new node starts. One added before 0.3.0 may be on **None**, and so may an imported one. |
| **IP Address** | One IPv4 or IPv6 address for each item. |
| **Options** > **Timeout** | Milliseconds until a lookup counts as failed, 2500 at first (from 0.2.0). |

Each item is one lookup, also when the same address comes twice. Past your quota a lookup fails with the API's message [until it resets](https://docs.vpndetection.io/api/rate-limits?utm_source=readme&utm_medium=referral&utm_campaign=n8n-plugin).

Only the address, your key and the node's version are sent, under our [terms](https://vpndetection.io/terms?utm_source=readme&utm_medium=referral&utm_campaign=n8n-plugin) and [privacy policy](https://vpndetection.io/privacy?utm_source=readme&utm_medium=referral&utm_campaign=n8n-plugin).

## Install it by hand

On an n8n of your own, **Settings** > **Community nodes** takes `n8n-nodes-vpndetection`. So does `npm install --legacy-peer-deps n8n-nodes-vpndetection` in `~/.n8n/nodes`. The flag keeps npm from fetching `n8n-workflow` too, which fails to build inside n8n's Docker image. The node is tested with n8n 3.7.4.

`scripts/e2e.sh` builds the node, lints it and runs the workflows in `e2e/`, all in Docker.

## Other Libraries

There are official VPNDetection client libraries available for many languages including PHP, Python, Go, Java, Ruby, and many popular frameworks such as Django, Rails, and Laravel. See our GitHub at https://github.com/vpndetection-io for more.

## About VPNDetection

VPN Detection API: Accurate anonymity detection identifying VPNs, residential proxies, hosting servers, Tor nodes, CDNs, relays and more.

[<picture><source media="(prefers-color-scheme: dark)" srcset="https://s3.vpndetection.io/vpndetection-public/brand/logo-dark.svg"><img src="https://s3.vpndetection.io/vpndetection-public/brand/logo.svg" alt="VPNDetection" height="40"/></picture>](https://vpndetection.io/?utm_source=readme&utm_medium=referral&utm_campaign=n8n-plugin)

## License

This project is licensed under the [MIT License](LICENSE).
