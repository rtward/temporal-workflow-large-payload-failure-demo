export async function greet(name: string): Promise<string> {
  return `Hello, ${name}!`;
}

export async function generateRandomData(length: number): Promise<string> {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * characters.length);
    result += characters[randomIndex];
  }
  return result;
}

export async function getLengthOfString(input: string): Promise<number> {
  return input.length;
}