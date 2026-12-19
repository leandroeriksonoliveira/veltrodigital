-- Discovery A · entrevistas com pacientes · Capilar Inteligente
-- Sem nome, telefone, foto ou prontuário.
-- Aplique no Neon: psql "$DATABASE_URL" -f db/discovery-entrevistas.sql

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE SEQUENCE IF NOT EXISTS discovery_tratamento_seq;
CREATE SEQUENCE IF NOT EXISTS discovery_pos_seq;

CREATE TABLE IF NOT EXISTS discovery_entrevistas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo text NOT NULL UNIQUE,
  perfil text NOT NULL CHECK (perfil IN ('tratamento', 'pos')),
  momento text NOT NULL CHECK (momento IN ('inicio', 'meio', 'retorno')),
  conduzido_por text NOT NULL,
  termo_aceito boolean NOT NULL CHECK (termo_aceito = true),
  foto_episodio text NOT NULL DEFAULT '',
  foto_orientacao text NOT NULL DEFAULT '',
  onde_guarda text NOT NULL DEFAULT '',
  pedido_profissional text NOT NULL DEFAULT '',
  esquecimento text NOT NULL DEFAULT '',
  lembrete_atual text NOT NULL DEFAULT '',
  preparacao_consulta text NOT NULL DEFAULT '',
  limite_compartilhar text NOT NULL DEFAULT '',
  convite_clinica text NOT NULL DEFAULT 'nao_sei'
    CHECK (convite_clinica IN ('opcao', 'esperado', 'obrigacao', 'nao_sei')),
  o_que_funciona text NOT NULL DEFAULT '',
  ja_pagou_ou_tentou text NOT NULL DEFAULT '',
  citacao text NOT NULL DEFAULT '',
  algo_mais text NOT NULL DEFAULT '',
  nota_interna text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_discovery_entrevistas_perfil
  ON discovery_entrevistas (perfil, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_discovery_entrevistas_created
  ON discovery_entrevistas (created_at DESC);
