"use client";
import { useEffect, useState, FormEvent } from "react";
import { supabase } from "@/lib/supabase";
import toast, { Toaster } from "react-hot-toast";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";

interface Student {
  id?: number;
  name: string;
  email: string;
  phone_number: string;
  gender: string;
}

export default function Home() {
  const [students, setStudents] = useState<Student[]>([]);

  const [form, setForm] = useState<Student>({
    name: "",
    email: "",
    phone_number: "",
    gender: "male",
  });

  const [editId, setEditId] = useState<number | null>(null);

  useEffect(() => {
    fetchStudents();
  }, []);

  // handleFormSubmit
  async function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (editId) {
      // Update existing student
      const { error } = await supabase
        .from("students")
        .update({
          name: form.name,
          email: form.email,
          phone_number: form.phone_number,
          gender: form.gender,
        })
        .eq("id", editId);

      if (error) {
        toast.error(`Failed to update: ${error.message}`);
      } else {
        toast.success("Student updated successfully");
        setEditId(null);
        fetchStudents();
      }
    } else {
      // Insert new student
      const { error } = await supabase.from("students").insert([form]);

      if (error) {
        toast.error(`Failed to create: ${error.message}`);
      } else {
        toast.success("Student added successfully");
        fetchStudents();
      }
    }

    setForm({
      name: "",
      email: "",
      phone_number: "",
      gender: "male",
    });
  }

  //fetch data
  async function fetchStudents() {
    const fetchData = await supabase.from("students").select("*");

    if (fetchData.error) {
      toast.error("Failed to fetch ${fetchData.error.message}");
    } else {
      console.log(fetchData.data);
      setStudents(fetchData.data || []);
    }
  }

  // handleEdit
  async function handleEdit(student: Student) {
    setForm(student);
    setEditId(student.id ?? null);
    fetchStudents();
  }

  // handleDelete

  async function handleDelete(student: Student) {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: `You want to delete ${student.name}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
    });

    if (result.isConfirmed) {
      const { error } = await supabase
        .from("students")
        .delete()
        .eq("id", student.id);

      if (error) {
        toast.error(`Failed to delete: ${error.message}`);
      } else {
        toast.success("Student deleted successfully");
        fetchStudents();
      }
    }
  }

  return (
    <>
      <div className="container my-5">
        <Toaster />
        <h3 className="mb-4">Student Management App</h3>
        <div className="row">
          <div className="col-md-4">
            {/* Left Column */}
            <div className="card mb-4">
              <div className="card-body">
                <form onSubmit={handleFormSubmit}>
                  <div className="mb-3">
                    <label className="form-label">Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Email</label>
                    <input
                      type="email"
                      className="form-control"
                      value={form.email}
                      onChange={(e) =>
                        setForm({ ...form, email: e.target.value })
                      }
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Phone Number</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.phone_number}
                      onChange={(e) =>
                        setForm({ ...form, phone_number: e.target.value })
                      }
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Gender</label>
                    <select
                      className="form-select"
                      value={form.gender}
                      onChange={(e) =>
                        setForm({ ...form, gender: e.target.value })
                      }
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <button className="btn btn-primary w-100">
                    {editId ? "Update" : "Add"} Student
                  </button>
                </form>
              </div>
            </div>
          </div>
          {/* Right Column */}
          <div className="col-md-8">
            <div className="table-responsive">
              <table className="table table-bordered">
                <thead className="table-light">
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone Number</th>
                    <th>Gender</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student.id}>
                      <td>{student.name}</td>
                      <td>{student.email}</td>
                      <td>{student.phone_number}</td>
                      <td>{student.gender}</td>
                      <td>
                        <button
                          className="btn btn-warning btn-sm me-2"
                          onClick={() => handleEdit(student)}
                        >
                          Edit
                        </button>

                        <button
                          className="btn btn-danger btn-sm me-2"
                          onClick={() => handleDelete(student)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
