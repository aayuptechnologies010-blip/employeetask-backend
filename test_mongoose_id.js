const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const Employee = require('./models/Employee');

const test = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const emp = new Employee({
    id: "emp_9999",
    name: "Test",
    email: "test@test.com",
    password: "123",
    designation: "test"
  });
  await emp.save();
  const fetched = await Employee.findOne({ id: "emp_9999" });
  console.log("fetched.id:", fetched.id);
  console.log("fetched._id:", fetched._id);
  await Employee.deleteOne({ id: "emp_9999" });
  process.exit(0);
};
test();
