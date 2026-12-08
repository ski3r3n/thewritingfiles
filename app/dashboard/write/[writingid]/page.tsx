"use client";
import { useEffect, useState } from "react";
import Sidebar from "@/components/sidebar";
import { createClient } from "@/lib/supabase/client";
import { useParams } from "next/navigation";
import { MilkdownProvider } from "@milkdown/react";
import { Crepe } from "@milkdown/crepe";
import { Milkdown, useEditor } from "@milkdown/react";
import "@milkdown/crepe/theme/common/style.css";
import "@/components/editor-theme.css";
const supabase = createClient();

const MilkdownEditor = ({
  defaultValue,
  onChange,
}: {
  defaultValue: string;
  onChange: (markdown: string) => void;
}) => {
  const { loading } = useEditor((root) => {
    const crepe = new Crepe({
      root,
      defaultValue,
    });
    crepe.on((listener) => {
      listener.markdownUpdated((_, markdown) => {
        onChange(markdown);
      });
    });
    return crepe;
  }, []);

  return (
    <div className="relative min-h-38.5">
      {loading && (
        <div className="absolute inset-0 z-10 rounded bg-mist-800 animate-pulse flex items-center justify-center">
          Loading editor...
        </div>
      )}
      <Milkdown />
    </div>
  );
};

async function updateWriting(
  title: string,
  content: string,
  writingId: string,
) {
  const { data, error } = await supabase
    .from("Writing")
    .update({
      title: title,
      data: content,
      edited_at: new Date().toISOString(),
    })
    .eq("id", parseInt(writingId))
    .select(); // check if actually updated
  console.log("Update writing response:", { data, error });
  if (error) {
    alert("Error saving writing: " + error.message);
    return error;
  }
  if (data.length === 0) {
    alert("No writing found to update or author mismatch.");
    return new Error("No writing found to update or author mismatch.");
  }

  alert("Writing saved successfully!");
  window.location.href = "/dashboard";
  return null;
}

async function fetchWriting(writingId: string) {
  const { data, error } = await supabase
    .from("Writing")
    .select("*")
    .eq("id", writingId);

  if (error) {
    console.error("Error fetching writing:", error);
    return null;
  }

  return data;
}

export default function EditWriting() {
  const writingId = useParams().writingid;
  const [writing, setWriting] = useState<{
    user_id: string;
    data: string;
    created_at: string;
    title: string;
    author: string;
    edited_at?: string;
  }>();
  const [content, setContent] = useState(writing?.data || "");
  const [isSaving, setIsSaving] = useState(false);
  useEffect(() => {
    let mounted = true;

    async function loadWriting() {
      const data = await fetchWriting(writingId?.toString() || "");
      // get user name for the writing
      if (data && data.length > 0) {
        const writing = data[0];
        const { data: userData, error: userError } = await supabase
          .from("Users")
          .select("username")
          .eq("id", writing.user_id);
        if (userData && userData.length > 0) {
          writing.author = userData[0].username;
        }
        if (userError) {
          console.error("Error fetching user data:", userError);
        }
        if (mounted && data) {
          console.log(data);
          setWriting(data[0]);
          setContent(data[0].data);
        }
      }
    }

    loadWriting();

    return () => {
      mounted = false;
    };
  }, [writingId]);

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!isSaving && content.trim().length > 0) {
        event.preventDefault();
        event.returnValue =
          "You have unsaved text. Are you sure you want to leave?";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [content, isSaving]);

  useEffect(() => {
    const handleLinkClick = (event: MouseEvent) => {
      if (isSaving || content.trim().length === 0) {
        return;
      }

      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a") as HTMLAnchorElement | null;
      if (!anchor || !anchor.href) {
        return;
      }

      const href = anchor.getAttribute("href") || "";
      if (
        href.startsWith("#") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:")
      ) {
        return;
      }

      const shouldLeave = window.confirm(
        "You have unsaved text. Are you sure you want to leave this page?",
      );
      if (!shouldLeave) {
        event.preventDefault();
      }
    };

    document.addEventListener("click", handleLinkClick, true);
    return () => {
      document.removeEventListener("click", handleLinkClick, true);
    };
  }, [content, isSaving]);

  return (
    <>
      <div className="flex">
        <Sidebar />
        <div className="flex-1 p-10 overflow-y-auto h-screen">
          <h1 className="text-3xl font-bold mb-4">Write</h1>
          <p className="text-lg text-gray-400">
            Go make some peak. I&apos;m waiting.
          </p>
          <form
            className="mt-6"
            onSubmit={async (e) => {
              e.preventDefault();
              setIsSaving(true);
              const title = (
                document.getElementById("title") as HTMLInputElement
              ).value;
              const error = await updateWriting(
                title,
                content,
                writingId?.toString() || "",
              );
              if (error) {
                setIsSaving(false);
              }
            }}
          >
            <input
              type="text"
              id="title"
              key={writing ? "loaded" : "loading"}
              className="text-2xl mb-4 p-4 border border-gray-300 rounded focus:outline-none focus:ring focus:ring-blue-200"
              placeholder="Title"
              defaultValue={writing?.title || ""}
            />
            <div className="mt-4 max-w-none text-lg w-full grid grid-cols-1 gap-4">
              {writing ? (
                <MilkdownProvider>
                  <MilkdownEditor
                    defaultValue={writing.data}
                    onChange={setContent}
                  />
                </MilkdownProvider>
              ) : (
                <div className="min-h-64 rounded bg-mist-800 animate-pulse flex items-center justify-center text-gray-400">
                  Loading writing...
                </div>
              )}
            </div>
            <button className="mt-4 bg-mist-800 hover:bg-mist-950 active:bg-mist-800 transition cursor-pointer text-white font-bold py-2 px-4 rounded">
              Save
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
