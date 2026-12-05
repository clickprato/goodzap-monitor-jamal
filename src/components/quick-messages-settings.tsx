import { useCallback, useEffect, useState } from "react";
import { MessageSquareText, Pencil, Plus, Save, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { deleteQuickMessage, loadQuickMessages, saveQuickMessage, QUICK_MESSAGE_TEXT_MAX, QUICK_MESSAGE_TITLE_MAX, type QuickMessage, type QuickMessageInput } from "@/lib/quick-messages";

type Editor = { id: number | null; values: QuickMessageInput };

export function QuickMessagesSettings() {
  const [rows, setRows] = useState<QuickMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [deleting, setDeleting] = useState<QuickMessage | null>(null);

  const reload = useCallback(async () => {
    try { setRows(await loadQuickMessages(supabase)); setError(null); }
    catch (e) { setError(e instanceof Error ? e.message : "Erro ao carregar."); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void reload(); }, [reload]);

  async function submit() {
    if (!editor) return;
    setBusy(true);
    try { await saveQuickMessage(supabase, editor.id, editor.values); setEditor(null); await reload(); }
    catch (e) { setError(e instanceof Error ? e.message : "Erro ao salvar."); }
    finally { setBusy(false); }
  }
  async function remove() {
    if (!deleting) return;
    setBusy(true);
    try { await deleteQuickMessage(supabase, deleting.id); setDeleting(null); await reload(); }
    catch (e) { setError(e instanceof Error ? e.message : "Erro ao excluir."); }
    finally { setBusy(false); }
  }

  return <section className="py-7">
    <div className="mb-2 flex items-center justify-between gap-3">
      <h2 className="flex items-center gap-2 text-base font-semibold"><MessageSquareText className="size-4 text-muted-foreground" />Mensagens Frequentes</h2>
      <Button size="sm" variant="outline" disabled={busy} onClick={() => { setError(null); setEditor({ id: null, values: { titulo: "", texto: "", ordem: rows.length } }); }}><Plus />Adicionar</Button>
    </div>
    <p className="mb-4 text-sm text-muted-foreground">Aparecem como botões abaixo do campo de mensagem no atendimento. Ao clicar, o texto substitui o que estiver digitado e o atendente envia manualmente.</p>
    {error && !editor && <p role="alert" className="mb-3 text-sm text-destructive">{error}</p>}
    {loading ? <p className="py-3 text-sm text-muted-foreground">Carregando...</p> : rows.length === 0 ? <p className="py-3 text-sm text-muted-foreground">Nenhuma mensagem cadastrada.</p> :
      <div className="divide-y divide-border">{rows.map((row) => <div key={row.id} className="flex items-start justify-between gap-3 py-4">
        <div className="min-w-0 flex-1"><p className="text-sm font-medium">{row.titulo}</p><p className="mt-1 whitespace-pre-wrap break-words text-xs text-muted-foreground">{row.texto}</p></div>
        <div className="flex shrink-0">
          <Button size="icon" variant="ghost" title="Editar" aria-label={`Editar ${row.titulo}`} disabled={busy} onClick={() => { setError(null); setEditor({ id: row.id, values: { titulo: row.titulo, texto: row.texto, ordem: row.ordem } }); }}><Pencil /></Button>
          <Button size="icon" variant="ghost" className="text-destructive" title="Excluir" aria-label={`Excluir ${row.titulo}`} disabled={busy} onClick={() => setDeleting(row)}><Trash2 /></Button>
        </div>
      </div>)}</div>}
    <Dialog open={editor !== null} onOpenChange={(open) => { if (!open && !busy) setEditor(null); }}>
      <DialogContent><DialogHeader><DialogTitle>{editor?.id === null ? "Adicionar" : "Editar"} — Mensagem Frequente</DialogTitle></DialogHeader>
        {editor && <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); void submit(); }}>
          <label className="block"><span className="mb-1.5 block text-xs font-medium text-muted-foreground">Título do botão</span><Input aria-label="Título do botão" maxLength={QUICK_MESSAGE_TITLE_MAX} value={editor.values.titulo} disabled={busy} placeholder="Ex: Chave PIX" onChange={(e) => setEditor({ ...editor, values: { ...editor.values, titulo: e.target.value } })} /></label>
          <label className="block"><span className="mb-1.5 block text-xs font-medium text-muted-foreground">Texto da mensagem</span><Textarea aria-label="Texto da mensagem" rows={5} maxLength={QUICK_MESSAGE_TEXT_MAX} value={editor.values.texto} disabled={busy} onChange={(e) => setEditor({ ...editor, values: { ...editor.values, texto: e.target.value } })} /></label>
          <label className="block"><span className="mb-1.5 block text-xs font-medium text-muted-foreground">Ordem de exibição</span><Input aria-label="Ordem de exibição" type="number" className="w-32" value={editor.values.ordem} disabled={busy} onChange={(e) => setEditor({ ...editor, values: { ...editor.values, ordem: Number(e.target.value) } })} /></label>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <DialogFooter><Button type="button" variant="outline" disabled={busy} onClick={() => setEditor(null)}>Cancelar</Button><Button type="submit" disabled={busy}><Save />{busy ? "Salvando..." : "Salvar"}</Button></DialogFooter>
        </form>}
      </DialogContent>
    </Dialog>
    <Dialog open={deleting !== null} onOpenChange={(open) => { if (!open && !busy) setDeleting(null); }}>
      <DialogContent><DialogHeader><DialogTitle>Excluir “{deleting?.titulo}”?</DialogTitle></DialogHeader><DialogFooter><Button variant="outline" disabled={busy} onClick={() => setDeleting(null)}>Cancelar</Button><Button variant="destructive" disabled={busy} onClick={() => void remove()}>Excluir</Button></DialogFooter></DialogContent>
    </Dialog>
  </section>;
}
