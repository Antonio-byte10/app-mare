/** Onde a chave do banco fica guardada. No app é o expo-secure-store; nos testes, um cofre em memória. */
export interface Cofre {
  ler(nome: string): Promise<string | null>;
  gravar(nome: string, valor: string): Promise<void>;
}

export const NOME_CHAVE = 'mare.db.key';

/**
 * Gera uma chave somente para um banco novo. Se o banco já existe e o cofre não
 * devolveu sua chave, preserva os dois para que a pessoa possa tentar novamente.
 */
export async function obterChave(
  cofre: Cofre,
  bancoExiste: boolean,
  gerar: () => string,
): Promise<string> {
  const existente = await cofre.ler(NOME_CHAVE);
  if (existente) return existente;
  if (bancoExiste) throw new Error('Chave do banco indisponível.');
  const chave = gerar();
  await cofre.gravar(NOME_CHAVE, chave);
  return chave;
}
