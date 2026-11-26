// Local-only role fixtures. Passwords are generated and stored outside Git by
// backend/seeder.js; never commit test credentials here.
const users = [
  {
    seedKey: 'local-admin',
    role: 'admin',
    name: 'Local Test Admin',
    email: 'admin@el-shop.local',
    isAdmin: true,
  },
  {
    seedKey: 'local-customer-one',
    role: 'user',
    name: 'Amina Rahman',
    email: 'amina@el-shop.local',
    isAdmin: false,
  },
  {
    seedKey: 'local-customer-two',
    role: 'user',
    name: 'Rafi Hasan',
    email: 'rafi@el-shop.local',
    isAdmin: false,
  },
];

export default users;
