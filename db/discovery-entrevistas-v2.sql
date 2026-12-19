-- Amplia a ficha da entrevista para hábitos, medicamento e disposição a pagar.
-- Pode rodar de novo: as colunas só entram se ainda não existirem.

ALTER TABLE discovery_entrevistas ADD COLUMN IF NOT EXISTS tempo_acompanhamento text NOT NULL DEFAULT '';
ALTER TABLE discovery_entrevistas ADD COLUMN IF NOT EXISTS foto_onde text NOT NULL DEFAULT '';
ALTER TABLE discovery_entrevistas ADD COLUMN IF NOT EXISTS foto_comparou text NOT NULL DEFAULT '';
ALTER TABLE discovery_entrevistas ADD COLUMN IF NOT EXISTS foto_teve_orientacao text NOT NULL DEFAULT '';
ALTER TABLE discovery_entrevistas ADD COLUMN IF NOT EXISTS canais text NOT NULL DEFAULT '';
ALTER TABLE discovery_entrevistas ADD COLUMN IF NOT EXISTS esqueceu_medicamento text NOT NULL DEFAULT '';
ALTER TABLE discovery_entrevistas ADD COLUMN IF NOT EXISTS esquecimento_frequencia text NOT NULL DEFAULT '';
ALTER TABLE discovery_entrevistas ADD COLUMN IF NOT EXISTS lembrete_tipo text NOT NULL DEFAULT '';
ALTER TABLE discovery_entrevistas ADD COLUMN IF NOT EXISTS preparo_retorno text NOT NULL DEFAULT '';
ALTER TABLE discovery_entrevistas ADD COLUMN IF NOT EXISTS ja_pagou text NOT NULL DEFAULT '';
ALTER TABLE discovery_entrevistas ADD COLUMN IF NOT EXISTS pagaria text NOT NULL DEFAULT '';
ALTER TABLE discovery_entrevistas ADD COLUMN IF NOT EXISTS valor_pagaria text NOT NULL DEFAULT '';
ALTER TABLE discovery_entrevistas ADD COLUMN IF NOT EXISTS pagaria_por text NOT NULL DEFAULT '';
ALTER TABLE discovery_entrevistas ADD COLUMN IF NOT EXISTS quem_deveria_pagar text NOT NULL DEFAULT '';
ALTER TABLE discovery_entrevistas ADD COLUMN IF NOT EXISTS automatico_confianca text NOT NULL DEFAULT '';
