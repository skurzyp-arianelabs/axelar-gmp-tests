# ITS Tutorial — English Summary

This repository follows the steps from the Axelar Interchain Token Service (ITS) tutorial:
https://docs.axelar.dev/dev/send-tokens/interchain-tokens/developer-guides/programmatically-create-a-canonical-token

Overview
--------
This project documents experiments performed while following the ITS tutorial. The goal was to create and deploy interchain tokens using Axelar and to verify the end-to-end flow between two chains.

Tested network pair
-------------------
- Primary: Avalanche ↔ Hedera (main focus)
- Additional check: Avalanche ↔ Optimism (for comparison)

Key findings
------------
- Hedera support in the Axelar SDK appears incomplete for the "Estimate Gas Fees" step used in the tutorial. The SDK cannot automatically estimate gas for Hedera transactions, which effectively makes Hedera not fully supported in the same way as other chains when following the tutorial verbatim.
- As a workaround, it is possible to provide gas values manually (hard-coded), which was done during testing.
- Two typical ITS flows were tested:
  1. Deploy an ERC-20 token on an EVM chain, create an interchain token, and deploy it on Hedera. This flow failed at the final deployment step on Hedera (the transaction failed on one of the Hedera contracts). The failure may be related to missing HBAR funds in the target contract or account.
  2. Deploy an HTS token on Hedera, create an interchain token for it, and deploy that token on an EVM chain. This flow failed early on the Hedera side (a Hedera transaction error occurred), preventing the process from proceeding.
- The Avalanche ↔ Optimism flow completed successfully in a separate check, indicating the issue is specific to Hedera integration rather than the general ITS flow.

Other notes
-----------
- The Axelar examples repository that contains ITS deployment examples can be difficult to use directly; some users report failures from Make scripts and deployment scripts which decreased its immediate usefulness during testing.

Recommendations & next steps
----------------------------
- If you plan to use Hedera with Axelar ITS, be prepared to:
  - Manually set gas/fee values for Hedera transactions.
  - Ensure target Hedera accounts and contracts have sufficient HBAR to pay for required operations.
- Investigate the specific Hedera transaction error logs to determine whether the failures are caused by missing funds, contract incompatibility, or an SDK limitation.
- Reach out to Axelar maintainers or their community channels to confirm current Hedera support and any SDK updates or recommended workarounds.
- Re-run the flows after the above checks and with any SDK updates to verify whether the issues are resolved.


References
----------
- Axelar ITS tutorial: https://docs.axelar.dev/dev/send-tokens/interchain-tokens/developer-guides/programmatically-create-a-canonical-token