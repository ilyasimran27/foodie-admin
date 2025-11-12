// src/contexts/AdminAuthContext.js - Simplified version
import React, { createContext, useContext, useState, useEffect } from "react";
import { supabase } from "../services/supabase";

const AdminAuthContext = createContext();

export const useAdminAuth = () => useContext(AdminAuthContext);

export const AdminAuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAdminUser("hello world");

    // Listen for auth changes
    const adminUser = localStorage.getItem("admin_user");
    console.log("admin user is here==>",adminUser)
    if (!adminUser) {
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange(async (event, session) => {
        console.log("session==>", session);
        if (session?.user) {
          setTimeout(() => {
            checkAdminUser("hello world 2");
          }, 5000);
        } else {
          setAdmin(null);
          setLoading(false);
        }
      });
    }

    return () => subscription.unsubscribe();
  }, []);

  const checkAdminUser = async (random) => {
    console.log("Checking admin user...", random, admin);
    try {
      if (!admin) {
        setLoading(true);
        const {
          data: { session },
        } = await supabase.auth.getSession();
        console.log("Current session:", session);
        if (!session?.user) {
          setLoading(false);
          return;
        }

        // Check if user is admin
        const { data: adminUser } = await supabase
          .from("admin_users")
          .select("*")
          .eq("id", session.user.id)
          .single();
        console.log("admin user--->", adminUser);
        if (adminUser) {
          setAdmin({ ...session.user, ...adminUser });
          localStorage.setItem(
            "admin_user",
            JSON.stringify({ ...session.user, ...adminUser })
          );
        } else {
          setAdmin(null);
        }
      }

      // Get current session
    } catch (error) {
      console.error("Error checking admin:", error);
      setAdmin(null);
    } finally {
      console.log("finished checking");
      setLoading(false);
    }
  };

  const signIn = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;
    return data;
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    localStorage.removeItem("admin_user");
    setAdmin(null);
  };

  const value = {
    admin,
    signIn,
    signOut,
    loading,
  };

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  );
};
