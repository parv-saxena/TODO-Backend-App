import Todo from "../models/todo.models.js";

export const createTodo = async(req,res)=>{

try{

  const   {title,description }=req.body;

  if(!title|| title.trim()===""){
    return res.status(500).json({
        success:false,
        message:"title is required"
    })
  }

  const todo= await Todo.create({
    title,description
  })

   return res.status(201).json({
        success:true,
        message:"todo created successfully ",
        todo,
    })

}catch(err){
return res.status(500).json({
    success:false,
    message:"server error",
    error  : err.message,
});

}

}

export const getTodos = async (req, res) => {
  try {
    const todos = await Todo.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "todos fetched successfully",
      count: todos.length,
      todos,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "server error",
      error: err.message,
    });
  }
};

export const getTodoById = async (req, res) => {
  try {
    const { id } = req.params;
    const todo = await Todo.findById(id);

    if (!todo) {
      return res.status(404).json({
        success: false,
        message: "todo not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "todo fetched successfully",
      todo,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "server error",
      error: err.message,
    });
  }
};

export const updateTodo = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, isCompleted } = req.body;
    const updates = {};

    if (title !== undefined) {
      if (!title || title.trim() === "") {
        return res.status(400).json({
          success: false,
          message: "title is required",
        });
      }
      updates.title = title.trim();
    }

    if (description !== undefined) {
      updates.description = description;
    }

    if (isCompleted !== undefined) {
      updates.isCompleted = isCompleted;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "nothing to update",
      });
    }

    const todo = await Todo.findByIdAndUpdate(id, updates, {
      returnDocument: "after",
      runValidators: true,
    });

    if (!todo) {
      return res.status(404).json({
        success: false,
        message: "todo not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "todo updated successfully",
      todo,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "server error",
      error: err.message,
    });
  }
};

export const deleteTodo = async (req, res) => {
  try {
    const { id } = req.params;
    const todo = await Todo.findByIdAndDelete(id);

    if (!todo) {
      return res.status(404).json({
        success: false,
        message: "todo not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "todo deleted successfully",
      todo,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "server error",
      error: err.message,
    });
  }
};