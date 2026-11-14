// Gera ids únicos para peças e especiais (só usado ao clicar em botões, no navegador)
let sequencia = 0;

export function novoId(prefixo: string): string {
  sequencia += 1;
  return `${prefixo}-${sequencia}`;
}
