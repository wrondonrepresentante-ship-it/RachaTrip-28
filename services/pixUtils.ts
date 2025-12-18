
// Funções utilitárias para PIX e formatação de texto

export const crc16 = (buffer: string): string => {
  let crc = 0xFFFF;
  for (let i = 0; i < buffer.length; i++) {
    crc ^= buffer.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = (crc << 1) ^ 0x1021;
      } else {
        crc = crc << 1;
      }
    }
  }
  return (crc & 0xFFFF).toString(16).toUpperCase().padStart(4, '0');
};

export const sanitizePixKey = (key: string): string => {
  if (!key) return '';
  if (key.includes('@')) return key.trim(); // Email
  const phoneMatch = key.replace(/\D/g, '').match(/^(\d{2,3})?(\d{2})(\d{8,9})$/);
  if (phoneMatch) return `+${phoneMatch[1] || '55'}${phoneMatch[2]}${phoneMatch[3]}`; // Phone
  return key.toUpperCase().replace(/[^A-Z0-9]/g, ''); // Random/CPF/CNPJ
};

export const normalizeText = (text: string, maxLength: number): string => {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9 ]/g, "")
    .toUpperCase()
    .substring(0, maxLength);
};

export const generatePixPayload = (key: string, name: string, city: string, amount: number, txId: string = '***'): string => {
  const cleanKey = sanitizePixKey(key);
  if (!cleanKey) return '';
  
  const cleanName = normalizeText(name || 'Recebedor', 25);
  const cleanCity = normalizeText(city || 'Cidade', 15);
  const amountStr = amount.toFixed(2);

  const payload = [
    '000201',
    '26' + (14 + cleanKey.length + 4).toString().padStart(2, '0') + 
    '0014br.gov.bcb.pix' + 
    '01' + cleanKey.length.toString().padStart(2, '0') + cleanKey,
    '52040000',
    '5303986',
    '54' + amountStr.length.toString().padStart(2, '0') + amountStr,
    '5802BR',
    '59' + cleanName.length.toString().padStart(2, '0') + cleanName,
    '60' + cleanCity.length.toString().padStart(2, '0') + cleanCity,
    '62' + (4 + txId.length).toString().padStart(2, '0') + 
    '05' + txId.length.toString().padStart(2, '0') + txId,
    '6304'
  ].join('');

  return payload + crc16(payload);
};
