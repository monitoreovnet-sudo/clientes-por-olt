ALTER TABLE auditorias ADD COLUMN ticket TEXT;
ALTER TABLE auditoria_onus ADD COLUMN ticket TEXT;
ALTER TABLE clientes_olt ADD COLUMN ticket TEXT;
CREATE INDEX IF NOT EXISTS idx_colt_ticket ON clientes_olt (ticket);
CREATE INDEX IF NOT EXISTS idx_aud_ticket ON auditorias (ticket);