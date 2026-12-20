PRAGMA foreign_keys = ON;

CREATE TABLE zones (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL
);
INSERT INTO zones VALUES ('P', 'Põhi'), ('I', 'Ida'), ('L', 'Lõuna'), ('K', 'Keskus');

CREATE TABLE sensors (
    id INTEGER PRIMARY KEY,
    zone_id TEXT NOT NULL REFERENCES zones(id),
    pressure INTEGER NOT NULL,
    status TEXT NOT NULL
);
INSERT INTO sensors VALUES
    (1, 'P', 12, 'leke'), (2, 'I', 20, 'ummistus'),
    (3, 'P', 17, 'leke'), (4, 'I', 23, 'ummistus'),
    (5, 'L', 43, 'leke'), (6, 'K', 18, 'test'),
    (7, 'L', 48, 'korras'), (8, 'K', 51, 'korras');

CREATE TABLE trays (
    id INTEGER PRIMARY KEY,
    zone_id TEXT NOT NULL REFERENCES zones(id),
    plant TEXT NOT NULL,
    water_l INTEGER NOT NULL
);
INSERT INTO trays VALUES
    (1, 'P', 'Tomat', 17), (2, 'P', 'Kurk', 14),
    (3, 'P', 'Paprika', 11), (4, 'P', 'Basiilik', 10),
    (5, 'I', 'Spinat', 11), (6, 'I', 'Salat', 15), (7, 'I', 'Till', 9),
    (8, 'L', 'Piparmünt', 25), (9, 'L', 'Melon', 34),
    (10, 'K', 'Rosmariin', 10);

CREATE TABLE part_models (
    id TEXT PRIMARY KEY,
    kind TEXT NOT NULL,
    diameter_mm INTEGER NOT NULL
);
INSERT INTO part_models VALUES ('M1', 'liitmik', 16), ('M2', 'tihend', 12),
    ('M3', 'filter', 16), ('M4', 'tihend', 16);

CREATE TABLE parts (
    id TEXT PRIMARY KEY,
    model_id TEXT NOT NULL REFERENCES part_models(id),
    label TEXT NOT NULL,
    stock INTEGER NOT NULL
);
INSERT INTO parts VALUES ('A17', 'M1', 'TORM-liitmik', 2),
    ('B22', 'M2', 'TORM-tihend', 5), ('C31', 'M3', 'TORM-filter', 3),
    ('D08', 'M4', 'VANA-tihend', 4), ('E11', 'M4', 'TORM-tihend', 0);

CREATE TABLE inventory (
    item_id TEXT PRIMARY KEY,
    qty INTEGER NOT NULL CHECK(qty > 0)
);
INSERT INTO inventory VALUES ('TOOL', 1), ('CAP', 1);

CREATE TABLE valves (
    id TEXT PRIMARY KEY,
    zone_id TEXT NOT NULL REFERENCES zones(id),
    diameter_mm INTEGER NOT NULL,
    state TEXT NOT NULL CHECK(state IN ('suletud', 'avatud'))
);
INSERT INTO valves VALUES ('P-1', 'P', 16, 'suletud'), ('I-1', 'I', 12, 'suletud'),
    ('L-1', 'L', 16, 'avatud'), ('K-1', 'K', 12, 'avatud');
