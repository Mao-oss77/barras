-- ===== NOVEDADES DE DICIEMBRE 2026 EN LA NUBE =====
-- Cómo usarlo: en Supabase, ir a "SQL Editor", pegar todo este archivo y oprimir "Run".
-- Correrlo ANTES de subir la versión nueva de la app: si no, la app no podría guardar en la nube.
-- Se puede correr más de una vez sin problema (lo que ya existe, lo deja quieto).

-- 1. "Agregar al informe": si la barra sale o no en Mi informe.
--    Todas las barras que ya existen quedan en "sí", así el informe sigue igual que antes.
alter table public.barras
  add column if not exists en_informe boolean not null default true;

-- 2. Barras por conteo: la meta (ej: 6) y la unidad (ej: "vasos").
--    Las demás barras las dejan vacías.
alter table public.barras
  add column if not exists meta integer check (meta between 1 and 100);
alter table public.barras
  add column if not exists unidad_conteo text;

-- 3. El tipo nuevo "conteo" (antes la nube solo aceptaba clic, arrastre y niveles)
alter table public.barras drop constraint if exists barras_tipo_check;
alter table public.barras
  add constraint barras_tipo_check check (tipo in ('clic', 'arrastre', 'niveles', 'conteo'));

-- 4. Tienda: el adorno que lleva cada barra (ej: "hojita"). Vacío si no tiene.
--    Lo comprado NO necesita columna nueva: las compras son movimientos de la tabla xp (motivo 'tienda').
alter table public.barras
  add column if not exists adorno text;

-- 5. Tienda: la forma de cada barra (ej: "corazon"). Vacío si es el vasito de siempre.
alter table public.barras
  add column if not exists forma text;

-- 6. Guardadas: la hora en que la barra se pasó a "Guardadas" (en pausa). Vacío si está a la vista.
alter table public.barras
  add column if not exists guardada bigint;

-- 7. "Lo logré": la hora en que la barra pasó a Logros (objetivo cumplido). Vacío si no.
alter table public.barras
  add column if not exists lograda bigint;

-- 8. Rutina de ejercicio: la rutina propia de esa barra (como texto), si la persona la editó.
--    Vacío = usa la de por defecto.
alter table public.barras
  add column if not exists rutina text;

-- 9. El tipo nuevo "rutina" (la nube debe aceptarlo, como pasó con "conteo")
alter table public.barras drop constraint if exists barras_tipo_check;
alter table public.barras
  add constraint barras_tipo_check check (tipo in ('clic', 'arrastre', 'niveles', 'conteo', 'rutina'));
