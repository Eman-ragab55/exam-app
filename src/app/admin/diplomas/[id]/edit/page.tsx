
"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

interface Diploma {
  id: string;
  title: string;
  description: string;
  image: string;
  immutable: boolean;
}

export default function EditDiplomaPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [currentImage, setCurrentImage] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchDiploma() {
      try {
        const response = await fetch(`/api/diplomas/${id}`, {
          method: "GET",
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok || !data?.diploma) {
          throw new Error(data?.message || "Failed to load diploma.");
        }

        if (cancelled) return;

        const diploma: Diploma = data.diploma;

        setTitle(diploma.title || "");
        setDescription(diploma.description || "");
        setCurrentImage(diploma.image || "");
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Something went wrong."
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    if (id) {
      fetchDiploma();
    }

    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const handleImageChange = (file?: File) => {
    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPEG, PNG, GIF, or WEBP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must not exceed 5MB.");
      return;
    }

    setError("");
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSave = async () => {
    setError("");

    if (!title.trim()) {
      setError("Please enter the diploma title.");
      return;
    }

    if (!description.trim()) {
      setError("Please enter the diploma description.");
      return;
    }

    try {
      setIsSaving(true);

      let imageUrl = currentImage;

      if (image) {
        const formData = new FormData();
        formData.append("image", image);

        const uploadResponse = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        const uploadData = await uploadResponse.json();

        if (!uploadResponse.ok || !uploadData?.url) {
          throw new Error(
            uploadData?.message || "Failed to upload image."
          );
        }

        imageUrl = uploadData.url;
      }

      const response = await fetch(`/api/diplomas/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          image: imageUrl,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message || "Failed to update diploma."
        );
      }

      router.push(`/admin/diplomas/${id}`);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="font-semibold text-[#2049C7]">
          Loading diploma...
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl text-[#172033]">
      <p className="mb-6 text-sm font-medium">
        <Link href="/admin/diplomas" className="hover:text-[#2049C7]">
          Diplomas
        </Link>
        <span className="mx-2 text-gray-400">/</span>
        <Link
          href={`/admin/diplomas/${id}`}
          className="hover:text-[#2049C7]"
        >
          {title || "Diploma"}
        </Link>
        <span className="mx-2 text-gray-400">/</span>
        <span className="text-gray-500">Edit</span>
      </p>

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Edit Diploma</h1>

        <div className="flex items-center gap-3">
          <Link
            href={`/admin/diplomas/${id}`}
            className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold hover:bg-gray-50"
          >
            Cancel
          </Link>

          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="rounded-lg bg-[#2049C7] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#173BAA] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
          {error}
        </div>
      )}

      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">
        <h2 className="mb-8 text-lg font-bold">Diploma Information</h2>

        <div className="mb-8">
          <label className="mb-3 block text-sm font-semibold">
            Image
          </label>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/gif,image/webp"
            className="hidden"
            onChange={(event) =>
              handleImageChange(event.target.files?.[0])
            }
          />

          <div
            onDragOver={(event) => {
              event.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setIsDragging(false);
              handleImageChange(event.dataTransfer.files?.[0]);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`flex min-h-52 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition ${
              isDragging
                ? "border-[#2049C7] bg-[#EFF4FF]"
                : "border-gray-300 bg-[#FAFBFF] hover:border-[#2049C7] hover:bg-[#F5F7FF]"
            }`}
          >
            {preview || currentImage ? (
              <div className="flex flex-col items-center gap-3">
                <Image
                  src={preview || currentImage}
                  alt="Diploma preview"
                  width={400}
                  height={160}
                  unoptimized
                  className="max-h-40 max-w-full rounded-lg object-contain"
                />

                <p className="text-sm font-semibold text-[#2049C7]">
                  {image?.name || "Current diploma image"}
                </p>

                <p className="text-xs text-gray-500">
                  Click to change image
                </p>
              </div>
            ) : (
              <>
                <p className="text-sm font-semibold">
                  Drop an image here or select from your computer
                </p>
                <p className="mt-2 text-xs text-gray-500">
                  JPEG, PNG, GIF or WEBP. Maximum size 5MB.
                </p>
              </>
            )}
          </div>
        </div>

        <div className="mb-6">
          <label
            htmlFor="diploma-title"
            className="mb-2 block text-sm font-semibold"
          >
            Title
          </label>

          <input
            id="diploma-title"
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#2049C7]"
          />
        </div>

        <div>
          <label
            htmlFor="diploma-description"
            className="mb-2 block text-sm font-semibold"
          >
            Description
          </label>

          <textarea
            id="diploma-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={5}
            className="w-full resize-y rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#2049C7]"
          />
        </div>
      </section>
    </div>
  );
}
