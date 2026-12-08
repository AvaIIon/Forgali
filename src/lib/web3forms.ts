// Web3Forms posts a submission to the mailbox its access key was issued for.
// The key below was issued for daniel@forgali.com. It is public by design: it
// names the destination mailbox and grants nothing else, which is why it sits
// in the source rather than a Vercel env var. Shared by the contact form and
// the product review form.
export const WEB3FORMS_ACCESS_KEY: string = "0119e47d-0a81-46d7-8e54-aa2c36803b48";
export const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";
