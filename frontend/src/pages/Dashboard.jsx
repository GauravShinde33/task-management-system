import { useEffect, useState } from "react";
import API from "../services/api";

function Dashboard() {

    const [tasks, setTasks] = useState([]);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [priorityFilter, setPriorityFilter] = useState("");

    const [currentPage, setCurrentPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);

    const [editingId, setEditingId] = useState(null);

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        status: "Pending",
        priority: "Low"
    });

    // Get Tasks
    const getTasks = async (page = 1) => {

        try {

            const response = await API.get(
                `/tasks?page=${page}&search=${search}&status=${statusFilter}&priority=${priorityFilter}`
            );

            setTasks(response.data.data);

            setCurrentPage(response.data.current_page);

            setLastPage(response.data.last_page);

        } catch (error) {

            console.log(error.response?.data || error.message);
        }
    };

    useEffect(() => {
        getTasks();
    }, []);

    // Handle Input
    const handleChange = (e) => {

        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // Create OR Update Task
    const handleSubmit = async (e) => {

        e.preventDefault();

        try {

            // Update
            if (editingId) {

                await API.put(`/tasks/${editingId}`, formData);

                alert("Task Updated");

                setEditingId(null);

            } else {

                // Create
                await API.post("/tasks", formData);

                alert("Task Created");
            }

            // Clear Form
            setFormData({
                title: "",
                description: "",
                status: "Pending",
                priority: "Low"
            });

            getTasks(currentPage);

        } catch (error) {

            console.log(error.response?.data || error.message);
        }
    };

    // Delete Task
    const deleteTask = async (id) => {

        try {

            await API.delete(`/tasks/${id}`);

            alert("Task Deleted");

            getTasks(currentPage);

        } catch (error) {

            console.log(error.response?.data || error.message);
        }
    };

    // Edit Task
    const editTask = (task) => {

        setEditingId(task.id);

        setFormData({
            title: task.title,
            description: task.description,
            status: task.status,
            priority: task.priority
        });
    };

    return (

        <div style={{ padding: "20px" }}>

            <h1>Task Management Dashboard</h1>

            {/* FORM */}

            <form onSubmit={handleSubmit}>

                <input
                    type="text"
                    name="title"
                    placeholder="Enter Title"
                    value={formData.title}
                    onChange={handleChange}
                />

                <br /><br />

                <textarea
                    name="description"
                    placeholder="Enter Description"
                    value={formData.description}
                    onChange={handleChange}
                />

                <br /><br />

                <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                >
                    <option>Pending</option>
                    <option>In Progress</option>
                    <option>Completed</option>
                </select>

                <br /><br />

                <select
                    name="priority"
                    value={formData.priority}
                    onChange={handleChange}
                >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                </select>

                <br /><br />

                <button type="submit">

                    {
                        editingId ? "Update Task" : "Create Task"
                    }

                </button>

            </form>

            <hr />

            {/* SEARCH + FILTERS */}

            <input
                type="text"
                placeholder="Search by title"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />

            <br /><br />

            <select
                onChange={(e) => setStatusFilter(e.target.value)}
            >
                <option value="">All Status</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
            </select>

            <br /><br />

            <select
                onChange={(e) => setPriorityFilter(e.target.value)}
            >
                <option value="">All Priority</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
            </select>

            <br /><br />

            <button onClick={() => getTasks()}>
                Search / Filter
            </button>

            <hr />

            {/* TASK LIST */}

            {
                tasks.length === 0 ? (

                    <p>No Tasks Found</p>

                ) : (

                    tasks.map((task) => (

                        <div
                            key={task.id}
                            style={{
                                border: "1px solid gray",
                                padding: "10px",
                                marginBottom: "10px"
                            }}
                        >

                            <h3>{task.title}</h3>

                            <p>{task.description}</p>

                            <p>
                                <strong>Status:</strong> {task.status}
                            </p>

                            <p>
                                <strong>Priority:</strong> {task.priority}
                            </p>

                            <button onClick={() => editTask(task)}>
                                Edit
                            </button>

                            <button
                                onClick={() => deleteTask(task.id)}
                                style={{ marginLeft: "10px" }}
                            >
                                Delete
                            </button>

                        </div>
                    ))
                )
            }

            {/* PAGINATION */}

            <div>

                <button
                    disabled={currentPage === 1}
                    onClick={() => getTasks(currentPage - 1)}
                >
                    Prev
                </button>

                <span style={{ margin: "0 10px" }}>
                    Page {currentPage}
                </span>

                <button
                    disabled={currentPage === lastPage}
                    onClick={() => getTasks(currentPage + 1)}
                >
                    Next
                </button>

            </div>

        </div>
    );
}

export default Dashboard;