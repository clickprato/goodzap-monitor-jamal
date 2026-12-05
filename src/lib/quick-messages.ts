import type { SupabaseClient } from "@supabase/supabase-js";

export type QuickMessage = { id: number; titulo: string; texto: string; ordem: number };
export type QuickMessageInput = { titulo: string; texto: string; ordem: number };

export const QUICK_MESSAGE_TITLE_MAX = 60;
export const QUICK_MESSAGE_TEXT_MAX = 4000;

// The table is newer than the generated types, so access it untyped.
const table = (client: SupabaseClient) => (client as unknown as SupabaseClient<any>).from("mensagens_frequentes");

export function validateQuickMessage(input: QuickMessageInput): QuickMessageInput {
  const titulo = input.titulo.trim();
  const texto = input.texto.trim();
  if (!titulo) throw new Error("Informe um título.");
  if (titulo.length > QUICK_MESSAGE_TITLE_MAX) throw new Error(`O título deve ter até ${QUICK_MESSAGE_TITLE_MAX} caracteres.`);
  if (!texto) throw new Error("Informe o texto da mensagem.");
  if (texto.length > QUICK_MESSAGE_TEXT_MAX) throw new Error(`O texto deve ter até ${QUICK_MESSAGE_TEXT_MAX} caracteres.`);
  const ordem = Number.isFinite(input.ordem) ? Math.trunc(input.ordem) : 0;
  return { titulo, texto, ordem };
}

/** Clicking a quick message replaces whatever was typed. */
export function applyQuickMessage(_currentDraft: string, message: Pick<QuickMessage, "texto">): string {
  return message.texto;
}

export async function loadQuickMessages(client: SupabaseClient): Promise<QuickMessage[]> {
  const { data, error } = await table(client).select("id, titulo, texto, ordem").order("ordem").order("id");
  if (error) throw new Error("Não foi possível carregar as mensagens frequentes.");
  return (data ?? []) as QuickMessage[];
}

export async function saveQuickMessage(client: SupabaseClient, id: number | null, input: QuickMessageInput) {
  const values = validateQuickMessage(input);
  const { error } = id === null ? await table(client).insert(values) : await table(client).update(values).eq("id", id);
  if (error) throw new Error("Não foi possível salvar. Apenas super-admins podem alterar mensagens frequentes.");
}

export async function deleteQuickMessage(client: SupabaseClient, id: number) {
  const { error } = await table(client).delete().eq("id", id);
  if (error) throw new Error("Não foi possível excluir a mensagem.");
}
