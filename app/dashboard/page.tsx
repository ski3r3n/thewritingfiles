"use client";
import { useEffect, useState } from "react";
import Sidebar from "@/components/sidebar";
import LoadingCard from "@/components/loadingcard";
import Card from "@/components/card";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

const supabase = createClient();

async function fetchWritings() {
  const { data, error } = await supabase.from("Writing").select("*");
  if (error) {
    console.error("Error fetching writings:", error);
    return [];
  }
  return data;
}

export default function Dashboard() {
  const [writings, setWritings] = useState<
    | {
        id: string;
        created_at: string;
        title: string;
        author: string;
      }[]
    | null
  >(null);
  const [searched, setSearch] = useState<string>("");
  const [userId, setUserId] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  useEffect(() => {
    let mounted = true;

    async function loadWritings() {
      const data = await fetchWritings();

      const userIds = Array.from(
        new Set(data.map((writing) => writing.user_id)),
      );
      if (userIds.length > 0) {
        const { data: usersData, error: usersError } = await supabase
          .from("Users")
          .select("id, username")
          .in("id", userIds);
        if (usersError) {
          console.error("Error fetching user data:", usersError);
        } else if (usersData) {
          const usernameById = new Map(
            usersData.map((user) => [user.id, user.username]),
          );
          for (const writing of data) {
            writing.author =
              usernameById.get(writing.user_id) ?? writing.author;
          }
        }
      }

      console.log("Fetched writings:", data);
      if (mounted && Array.isArray(data)) {
        setWritings(
          data as {
            id: string;
            created_at: string;
            title: string;
            author: string;
          }[],
        );
      }
    }

    loadWritings();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <>
      <div className="flex">
        <Sidebar />
        <div className="flex-1 p-10 overflow-y-auto h-screen">
          <h1 className="text-3xl font-bold mb-4">Dashboard</h1>
          <p className="text-lg text-gray-400">
            See your own and your friends&apos; writings here!
          </p>
          <input
            type="text"
            placeholder="Search writings..."
            className="bg-mist-800 text-gray-400 placeholder:text-gray-500 border border-gray-300 rounded focus:outline-none focus:ring focus:ring-blue-200 p-2 mt-4 mr-4"
            value={searched}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="bg-mist-800 text-gray-400 placeholder:text-gray-500 border border-gray-300 rounded focus:outline-none focus:ring focus:ring-blue-200 p-2 mt-4 mr-4"
            onChange={(e) => setUserId(e.target.value)}
          >
            <option value="">All Authors</option>
            {Array.from(new Set(writings?.map((w) => w.author))).map(
              (author) => (
                <option key={author} value={author}>
                  {author}
                </option>
              ),
            )}
          </select>
          <select
            className="bg-mist-800 text-gray-400 placeholder:text-gray-500 border border-gray-300 rounded focus:outline-none focus:ring focus:ring-blue-200 p-2 mt-4"
            onChange={(e) => setSortOrder(e.target.value as "asc" | "desc")}
          >
            <option value="desc">Newest First</option>
            <option value="asc">Oldest First</option>
          </select>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
            {writings
              ? writings
                  .filter((writing) =>
                    writing.title
                      .toLowerCase()
                      .includes(searched.toLowerCase()),
                  )
                  .filter((writing) =>
                    userId ? writing.author === userId : true,
                  )
                  .sort((a, b) => {
                    if (sortOrder === "asc") {
                      return (
                        new Date(a.created_at).getTime() -
                        new Date(b.created_at).getTime()
                      );
                    } else {
                      return (
                        new Date(b.created_at).getTime() -
                        new Date(a.created_at).getTime()
                      );
                    }
                  })
                  .map((writing) => (
                    <Card
                      key={writing.id}
                      title={writing.title}
                      author={writing.author}
                      date={writing.created_at.slice(0, 10)}
                      href={`/dashboard/${writing.id}`}
                    />
                  ))
              : [...Array(6)].map((_, index) => <LoadingCard key={index} />)}
          </div>
          <Link
            className=" mt-4 rounded-lg p-4 flex items-center justify-center bg-mist-800"
            href="/dashboard/write"
          >
            + Create New Writing
          </Link>
        </div>
      </div>
    </>
  );
}
