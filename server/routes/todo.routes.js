import express from 'express';
import { createTodo, deleteTodo, getTodoById, getTodos, updateTodo } from '../controllers/todo.controller.js';


const route = express.Router();

route.get('/', getTodos);
route.get('/:id', getTodoById);

route.post('/add',createTodo)
route.put('/:id', updateTodo);
route.delete('/:id', deleteTodo);


export default route;
