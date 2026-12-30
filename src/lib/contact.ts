/** A phone number as links need it, with Nigeria's code in place of a leading zero. */
function internationalNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (phone.trim().startsWith("+")) return digits;
  if (digits.startsWith("00")) return digits.slice(2);
  return digits.startsWith("0") ? `234${digits.slice(1)}` : digits;
}

export const telLink = (phone: string): string => `tel:+${internationalNumber(phone)}`;
export const whatsAppLink = (phone: string): string => `https://wa.me/${internationalNumber(phone)}`;
