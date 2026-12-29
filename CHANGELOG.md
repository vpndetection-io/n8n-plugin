# Changelog

What each release changed for you, newest first. Each line is a commit's summary, linked to its full description and diff.

## 0.3.0 - 2026-12-29

### Features

- Start a new node on API Key, so it asks for a credential. On None, its answers stopped saying whether an address is a VPN's after a few lookups. A node already in a workflow stays as it is ([`05230ed`](https://github.com/vpndetection-io/n8n-plugin/commit/05230edeb39aabe20a1087cdd4e8542be83c0454))

### Fixes

- Name the **IP lookup** permission in the credential, as the console calls it ([`05230ed`](https://github.com/vpndetection-io/n8n-plugin/commit/05230edeb39aabe20a1087cdd4e8542be83c0454))
- Say that your organization's quota is used up when it is ([`05230ed`](https://github.com/vpndetection-io/n8n-plugin/commit/05230edeb39aabe20a1087cdd4e8542be83c0454))

## 0.2.0 - 2026-12-23

### Features

- Fail a lookup that has no answer after 2.5 seconds, and change that with the new Timeout option ([`4b38fff`](https://github.com/vpndetection-io/n8n-plugin/commit/4b38fff71b985cb3a9987d3dae4a5a397d24c477))

### Fixes

- Fail an item with no address on its own, so the error output gets it and the other items are looked up ([`4b38fff`](https://github.com/vpndetection-io/n8n-plugin/commit/4b38fff71b985cb3a9987d3dae4a5a397d24c477))
- Refuse text that isn't an IP address, such as `myip`, which the API answers for the n8n server's own address ([`d237d9c`](https://github.com/vpndetection-io/n8n-plugin/commit/d237d9cee344d9c1dc0d596ba000fe10eadb005c))
- Send an answer past your organization's quota to the error output, when it's on, with its basics in `details` ([`d237d9c`](https://github.com/vpndetection-io/n8n-plugin/commit/d237d9cee344d9c1dc0d596ba000fe10eadb005c))

## 0.1.1 - 2026-12-15

### Documentation

- README: a paid plan answers more fields, at the volume you need ([`ba802ac`](https://github.com/vpndetection-io/n8n-plugin/commit/ba802acd1258c157ff7388c6d34d7a14882ea932))

## 0.1.0 - 2026-12-07

### Features

- Look up an IP address in VPNDetection from n8n workflows, with no key or with an API key, and as a tool for n8n's AI Agent ([`d74ac19`](https://github.com/vpndetection-io/n8n-plugin/commit/d74ac1955d7848c2e697b1d8c09923875a13b74b))
