import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Os valores vêm das variáveis do repositório no GitHub (VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY).
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const chave = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** Fica vazio (null) enquanto o Supabase não estiver configurado. O app continua abrindo. */
export const supabase: SupabaseClient | null = url && chave ? createClient(url, chave) : null;

export const supabaseConfigurado = supabase !== null;
