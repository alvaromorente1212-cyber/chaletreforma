'use strict';
/* Conexión a Supabase (proyecto tablero-equipo). La clave publicable es pública por diseño:
   lo que protege los datos son las políticas RLS (solo emails de rf_miembros). */
window.RF_CONFIG = {
  supabaseUrl: 'https://xefnuudfxyisaogadnmp.supabase.co',
  supabaseKey: 'sb_publishable_aZZqdtt-x6gjEmF1kxW0ng_lDATB4I7',
  bucket: 'rf-media',
  tablePrefix: 'rf_'
};
