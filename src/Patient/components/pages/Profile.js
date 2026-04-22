import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../../services/api";
import Navbar from "../Navbar";

function Profile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState({
    name: "",
    age: "",
    gender: ""
  });

  useEffect(() => {
    API.get("/profile", {
      headers: {
        token: localStorage.getItem("token")
      }
    })
      .then(res => setProfile(res.data))
      .catch(() => alert("Profile not found"));
  }, []);

  const updateProfile = async () => {
    try {
      await API.post(
        "/profile",
        {
          name: profile.name,
          age: Number(profile.age),
          gender: profile.gender
        },
        {
          headers: {
            token: localStorage.getItem("token")
          }
        }
      );

      alert("✅ Profile updated successfully");
      navigate("/dashboard");   // 👈 IDHE NUVVU KAVALANADI
    } catch {
      alert("❌ Error updating profile");
    }
  };

  return (
    <>
      <Navbar />
      <h2>Profile</h2>

      <input
        placeholder="Name"
        value={profile.name}
        onChange={(e) =>
          setProfile({ ...profile, name: e.target.value })
        }
      />

      <input
        type="number"
        placeholder="Age"
        value={profile.age}
        onChange={(e) =>
          setProfile({ ...profile, age: e.target.value })
        }
      />

      <select
        value={profile.gender}
        onChange={(e) =>
          setProfile({ ...profile, gender: e.target.value })
        }
      >
        <option value="">Select Gender</option>
        <option value="male">Male</option>
        <option value="female">Female</option>
      </select>

      <br /><br />
      <button onClick={updateProfile}>Update</button>
    </>
  );
}

export default Profile;
