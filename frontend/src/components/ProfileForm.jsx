import { useEffect, useState } from "react";

import { changePassword } from "../api/authApi";


export default function ProfileForm({ user, onSave }) {
const [form, setForm] = useState({
  name: user.name,
  mobile: user.mobile || "",
  availability: user.availability || "Available",

  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
});

  const [showPassword, setShowPassword] = useState(false);
const handleChangePassword = async () => {

  try {

    setPasswordError("");

    if (
      !form.currentPassword ||
      !form.newPassword ||
      !form.confirmPassword
    ) {
      setPasswordError(
        "All password fields are required."
      );
      return;
    }

    if (form.newPassword.length < 8) {
      setPasswordError(
        "Password must be at least 8 characters."
      );
      return;
    }

    if (
      form.newPassword !== form.confirmPassword
    ) {
      setPasswordError(
        "Passwords do not match."
      );
      return;
    }

    await changePassword({

      currentPassword: form.currentPassword,

      newPassword: form.newPassword,

      confirmPassword: form.confirmPassword,

    });

    alert("Password changed successfully.");

    setForm((prev) => ({
      ...prev,
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    }));

    setShowPassword(false);

  } catch (err) {

    setPasswordError(
      err.response?.data?.message ||
      "Failed to change password."
    );

  }

};
  const [nameError, setNameError] = useState("");
  const [mobileError, setMobileError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  useEffect(() => {
setForm((current) => ({
  ...current,
  name: user.name,
  mobile: user.mobile || "",
  availability: user.availability || "Available",
}));
  }, [user]);

  const update = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });

    if (event.target.name === "name")
      setNameError("");

    if (event.target.name === "mobile")
      setMobileError("");

   if (
  event.target.name === "currentPassword" ||
  event.target.name === "newPassword" ||
  event.target.name === "confirmPassword"
)
      setPasswordError("");
  };

  const submit = (event) => {
    event.preventDefault();

    setNameError("");
    setMobileError("");
    setPasswordError("");

    let valid = true;

    if (!form.name.trim()) {
      setNameError("Full name is required.");
      valid = false;
    }

    if (
      form.mobile &&
      !/^[0-9]{10}$/.test(form.mobile)
    ) {
      setMobileError(
        "Mobile number must contain exactly 10 digits."
      );
      valid = false;
    }


    if (!valid) return;
onSave({
  name: form.name,
  mobile: form.mobile,
  availability: form.availability,
});


  };

  return (
<div className="card w-full">
      <div className="mb-8 flex items-center gap-6 border-b border-gray-200 pb-8 dark:border-slate-700">
        <span className="flex h-24 w-24 items-center justify-center rounded-full bg-brand-700 text-4xl font-bold text-white shadow-lg">
          {user.name[0]}
        </span>

        <div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
            {user.name}
          </h3>

          <p className="text-gray-500 dark:text-slate-400">
            {user.role}
          </p>
        </div>
      </div>

      <form
        onSubmit={submit}
        className="w-full space-y-8"
      >
      <div className="grid w-full gap-8 lg:grid-cols-2">

  {/* Full Name */}
  <div>
    <label className="label">
      Full Name
    </label>

    <input
      className={`field h-12 ${
        nameError ? "border-red-500" : ""
      }`}
      name="name"
      value={form.name}
      onChange={update}
    />

    {nameError && (
      <p className="mt-1 text-sm text-red-600">
        {nameError}
      </p>
    )}
  </div>

  {/* Email */}
  <div>
    <label className="label">
      Email
    </label>

    <input
      className="field h-12"
      value={user.email}
      disabled
    />
  </div>

  {/* Mobile */}
  <div>
    <label className="label">
      Mobile Number
    </label>

    <input
      className={`field h-12 ${
        mobileError ? "border-red-500" : ""
      }`}
      name="mobile"
      value={form.mobile}
      onChange={update}
    />

    {mobileError && (
      <p className="mt-1 text-sm text-red-600">
        {mobileError}
      </p>
    )}
  </div>
  {user.role === "Staff" && (
  <div>
    <label className="label">
      Availability
    </label>

 <select
  className="field h-12"
  name="availability"
  value={form.availability}
  onChange={update}
>

  <option value="Available">
    🟢 Available
  </option>

  <option value="Busy">
    🟡 Busy
  </option>

  <option value="Not Available">
    🔴 Not Available
  </option>

</select>
  </div>
)}

</div>
       {showPassword && (
  <div className="mt-4 grid gap-6 lg:grid-cols-2 rounded-xl bg-gray-50 p-6 dark:bg-slate-900">

  <div>
  <label className="label">
    Current Password
  </label>

  <input
    type="password"
    className="field h-12"
    name="currentPassword"
    value={form.currentPassword}
    onChange={update}
  />
  
</div>

<div>
  <label className="label">
    New Password
  </label>

  <input
    type="password"
    className="field h-12"
    name="newPassword"
    value={form.newPassword}
    onChange={update}
  />
</div>

<div className="lg:col-span-2">
  <label className="label">
    Confirm Password
  </label>

  <input
    type="password"
    className="field h-12"
    name="confirmPassword"
    value={form.confirmPassword}
    onChange={update}
  />
</div>
    {passwordError && (
      <div className="lg:col-span-2">
        <p className="text-sm text-red-600">
          {passwordError}
        </p>
      </div>
      
    )}
    <div className="lg:col-span-2 flex justify-end">

  <button
    type="button"
    className="btn-primary"
    onClick={handleChangePassword}
  >
    Update Password
  </button>

</div>
  </div>
)}

<div className="flex items-center justify-between border-t border-gray-200 pt-6 dark:border-slate-700">

<div className="flex gap-4">

  <button
    type="button"
    className="btn-secondary"
    onClick={() =>
      setShowPassword(!showPassword)
    }
  >
    Change Password
  </button>



</div>

<button
  type="submit"
  className="btn-primary px-8"
>
  Save Changes
</button>
</div>
      </form>
  </div>
  );
}