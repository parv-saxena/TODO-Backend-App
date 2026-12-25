import mongoose from "mongoose";


// 1. Define the Schema (Blueprint)


const todoSchema = new mongoose.Schema({
  title: { type: String, required: true,trim:true },

description: { type: String, default:"" },
isCompleted: { type: Boolean, default: false,}
},{
    timestamps:true
}
);

// 2. Compile the Model (Database Interface)
const Todo= mongoose.model("Todo",todoSchema);

export default Todo;