"use strict";

import { readdirSync } from "fs";
import { basename as _basename, dirname } from "path";
import { env as _env } from "process";
import Sequelize, { DataTypes } from "sequelize";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const basename = _basename(__filename);
const env = _env.NODE_ENV || "development";

import configs from "../config/config.js";
const config = configs[env];

const db = {};

let sequelize;
if (config.use_env_variable) {
  sequelize = new Sequelize(_env[config.use_env_variable], config);
} else {
  sequelize = new Sequelize(
    config.database,
    config.username,
    config.password,
    config
  );
}

const files = readdirSync(__dirname).filter(
  (file) =>
    file.indexOf(".") !== 0 && file !== basename && file.slice(-3) === ".js"
);

for await (const file of files) {
  const model = await import(`./${file}`);
  const namedModel = model.default(sequelize, DataTypes);
  db[namedModel.name] = namedModel;
}

Object.keys(db).forEach((modelName) => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

db.sequelize = sequelize;
db.Sequelize = Sequelize;

export default db;
