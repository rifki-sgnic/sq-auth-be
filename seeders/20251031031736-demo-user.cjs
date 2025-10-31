"use strict";

const bcrypt = require("bcrypt");

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const hashed = await bcrypt.hash("123456", 10);

    await queryInterface.bulkInsert("Users", [
      {
        id: "f47ac10b-58cc-4372-a567-0e02b2c3d479",
        name: "Demo User",
        email: "user@sidequest.com",
        password: hashed,
        role: "user",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "2d9c3b6f-44d2-495e-91f2-76c2450a6dc2",
        name: "Admin",
        email: "admin@sidequest.com",
        password: hashed,
        role: "admin",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete("Users", null, {});
  },
};
