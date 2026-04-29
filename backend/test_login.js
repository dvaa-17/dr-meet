const UserModel = require('./models/userModel');

async function testUpdate() {
   try {
      const user = await UserModel.findByPhone('5555555555'); 
      if (user) {
         console.log('Old last_login:', user.last_login);
         await UserModel.updateLastLogin(user.id);
         const updated = await UserModel.findById(user.id);
         console.log('New last_login:', updated.last_login);
      } else {
         console.log('User not found');
      }
      process.exit(0);
   } catch (err) {
      console.error(err);
      process.exit(1);
   }
}

testUpdate();
