#![no_std]

multiversx_sc::imports!();
multiversx_sc::derive_imports!();

#[multiversx_sc::contract]
pub trait Crowdfunding {

    #[init]
    fn init(
        &self,
        target: BigUint,
        deadline: u64,
    ) {
        require!(target > 0, "Target must be greater than zero");
        require!(
            deadline > self.blockchain().get_block_timestamp(),
            "Deadline must be in the future"
        );
        self.target().set(&target);
        self.deadline().set(deadline);
        self.owner().set(self.blockchain().get_caller());
    }

    #[payable("EGLD")]
    #[endpoint]
    fn fund(&self) {
        require!(
            self.blockchain().get_block_timestamp() < self.deadline().get(),
            "Funding period has ended"
        );
        let payment = self.call_value().egld_value().clone_value();
        require!(payment > 0, "Must send EGLD to fund");

        let caller = self.blockchain().get_caller();
        self.donations(&caller).update(|current| *current += &payment);
    }

    #[endpoint]
    fn claim_refund(&self) {
        require!(
            self.blockchain().get_block_timestamp() >= self.deadline().get(),
            "Funding period not yet ended"
        );
        require!(
            self.blockchain().get_sc_balance(&EgldOrEsdtTokenIdentifier::egld(), 0)
            < self.target().get(),
            "Target was met - no refunds"
        );

        let caller = self.blockchain().get_caller();
        let donated = self.donations(&caller).get();
        require!(donated > 0, "Nothing to refund");

        self.donations(&caller).clear();
        self.send().direct_egld(&caller, &donated);
    }

    #[endpoint]
    fn claim_funds(&self) {
        let caller = self.blockchain().get_caller();
        require!(caller == self.owner().get(), "Only owner can claim funds");
        require!(
            self.blockchain().get_block_timestamp() >= self.deadline().get(),
            "Funding period not yet ended"
        );

        let balance = self.blockchain()
            .get_sc_balance(&EgldOrEsdtTokenIdentifier::egld(), 0);
        require!(balance >= self.target().get(), "Target not reached");
        require!(balance > 0, "No funds to claim");

        self.send().direct_egld(&caller, &balance);
    }

    #[view(getTarget)]
    fn get_target(&self) -> BigUint {
        self.target().get()
    }

    #[view(getDeadline)]
    fn get_deadline(&self) -> u64 {
        self.deadline().get()
    }

    #[view(getOwner)]
    fn get_owner(&self) -> ManagedAddress {
        self.owner().get()
    }

    #[view(getBalance)]
    fn get_balance(&self) -> BigUint {
        self.blockchain()
            .get_sc_balance(&EgldOrEsdtTokenIdentifier::egld(), 0)
    }

    #[view(getDonation)]
    fn get_donation(&self, donor: ManagedAddress) -> BigUint {
        self.donations(&donor).get()
    }

    #[view(getStatus)]
    fn get_status(&self) -> u8 {
        let now = self.blockchain().get_block_timestamp();
        if now < self.deadline().get() {
            return 0;
        }
        let balance = self.blockchain()
            .get_sc_balance(&EgldOrEsdtTokenIdentifier::egld(), 0);
        if balance >= self.target().get() {
            return 1;
        }
        2
    }

    #[storage_mapper("target")]
    fn target(&self) -> SingleValueMapper<BigUint>;

    #[storage_mapper("deadline")]
    fn deadline(&self) -> SingleValueMapper<u64>;

    #[storage_mapper("owner")]
    fn owner(&self) -> SingleValueMapper<ManagedAddress>;

    #[storage_mapper("donations")]
    fn donations(&self, donor: &ManagedAddress) -> SingleValueMapper<BigUint>;
}