# Crowdfunding DApp

A decentralised crowdfunding application built on MultiversX. Users can fund a campaign with EGLD. If the target is reached by the deadline, the owner can withdraw the funds. If not, contributors can claim refunds.

## Platform
MultiversX (devnet)

## Contract Address
erd1qqqqqqqqqqqqqpgq6v7j8a3hv0qw8tlr8slw76gpccqutkdv6ddq3tfcrr

## Contract Endpoints
- `init(target, deadline)` — deploys the contract with a funding goal and deadline
- `fund()` — payable, accepts EGLD contributions
- `claim_funds()` — owner withdraws if target met after deadline
- `claim_refund()` — donors get refund if target not met after deadline

## Views
- `getBalance` — current amount raised
- `getTarget` — funding goal
- `getDeadline` — deadline timestamp
- `getStatus` — 0=active, 1=success, 2=failed
- `getDonation(address)` — amount donated by a specific address

## Running the frontend locally
cd frontend
npm install
npm run dev
Then open http://localhost:5173