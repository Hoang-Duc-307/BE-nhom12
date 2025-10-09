'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('SanPhams', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      ten_mon: {
        type: Sequelize.STRING,
        allowNull: false
      },
      anh: {
        type: Sequelize.STRING
      },
      gia: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      mo_ta: {
        type: Sequelize.TEXT
      },
      don_vi: {
        type: Sequelize.STRING
      },
      kich_co: {
        type: Sequelize.STRING
      },
      trang_thai: {
        type: Sequelize.ENUM('hien', 'an'),
        allowNull: false,
        defaultValue: 'hien'
      },
      phan_loai: {
        type: Sequelize.STRING
      },
      chi_tiet_phan_loai: {
        type: Sequelize.STRING
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW
      }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('SanPhams');
  }
};