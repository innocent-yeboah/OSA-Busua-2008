"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card, CardHeader } from "@/components/ui/Card";
import { Input, Textarea, Checkbox } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { Alert } from "@/components/ui/Alert";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Member } from "@/lib/types/database";

export function ProfileForm({ member }: { member: Member }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<"idle" | "ok" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photo, setPhoto] = useState(member.profile_photo);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("idle");
    setError(null);
    const form = new FormData(e.currentTarget);

    const updates = {
      full_name: String(form.get("full_name") ?? "").trim(),
      phone: String(form.get("phone") ?? "").trim(),
      alternative_phone: String(form.get("alternative_phone") ?? "").trim() || null,
      whatsapp_phone: String(form.get("whatsapp_phone") ?? "").trim() || null,
      date_of_birth: String(form.get("date_of_birth") ?? "") || null,
      business_name: String(form.get("business_name") ?? "").trim() || null,
      business_type: String(form.get("business_type") ?? "").trim() || null,
      business_phone: String(form.get("business_phone") ?? "").trim() || null,
      business_website: String(form.get("business_website") ?? "").trim() || null,
      residential_address: String(form.get("residential_address") ?? "").trim() || null,
      hometown: String(form.get("hometown") ?? "").trim() || null,
      bio: String(form.get("bio") ?? "").trim() || null,
      privacy_show_phone: !!form.get("privacy_show_phone"),
      privacy_show_email: !!form.get("privacy_show_email"),
      privacy_show_business: !!form.get("privacy_show_business"),
      privacy_show_address: !!form.get("privacy_show_address"),
      notify_email: !!form.get("notify_email"),
      notify_whatsapp: !!form.get("notify_whatsapp"),
    };

    startTransition(async () => {
      const supabase = createSupabaseBrowserClient();
      const { error: err } = await supabase
        .from("members")
        .update(updates)
        .eq("id", member.id);
      if (err) {
        setStatus("error");
        setError(err.message);
        return;
      }
      setStatus("ok");
      router.refresh();
    });
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !member.user_id) return;
    setPhotoUploading(true);
    setError(null);

    try {
      const supabase = createSupabaseBrowserClient();
      const ext = file.name.split(".").pop() || "jpg";
      const path = `${member.user_id}/avatar.${ext}`;
      const { error: upErr } = await supabase.storage
        .from("avatars")
        .upload(path, file, { upsert: true, contentType: file.type });
      if (upErr) throw upErr;
      const { data } = supabase.storage.from("avatars").getPublicUrl(path);
      const url = `${data.publicUrl}?t=${Date.now()}`;
      await supabase
        .from("members")
        .update({ profile_photo: url })
        .eq("id", member.id);
      setPhoto(url);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setPhotoUploading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {status === "ok" && <Alert tone="success">Profile updated.</Alert>}
      {status === "error" && error && <Alert tone="danger">{error}</Alert>}

      <Card>
        <CardHeader title="Profile photo" />
        <div className="flex items-center gap-5">
          <Avatar src={photo} name={member.full_name} size={88} />
          <div>
            <input
              type="file"
              accept="image/*"
              id="photo"
              className="hidden"
              onChange={handlePhotoUpload}
            />
            <label
              htmlFor="photo"
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-brand-200 bg-white px-4 text-sm font-medium text-brand-700 hover:bg-brand-50"
            >
              {photoUploading ? "Uploading…" : "Upload new photo"}
            </label>
            <p className="mt-2 text-xs text-slate-500">
              JPG/PNG, square images look best. Up to 4 MB.
            </p>
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader title="Personal" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Full name"
            name="full_name"
            defaultValue={member.full_name}
            required
          />
          <Input
            label="Email"
            type="email"
            defaultValue={member.email}
            disabled
          />
          <Input
            label="Phone"
            name="phone"
            defaultValue={member.phone}
            required
          />
          <Input
            label="WhatsApp phone"
            name="whatsapp_phone"
            defaultValue={member.whatsapp_phone ?? ""}
            hint="Used for notifications. Defaults to your phone."
          />
          <Input
            label="Alternative phone"
            name="alternative_phone"
            defaultValue={member.alternative_phone ?? ""}
          />
          <Input
            label="Date of birth"
            type="date"
            name="date_of_birth"
            defaultValue={member.date_of_birth ?? ""}
            hint="So we can wish you well on your day."
          />
          <Input
            label="Hometown"
            name="hometown"
            defaultValue={member.hometown ?? ""}
          />
          <Input
            label="Residential address"
            name="residential_address"
            defaultValue={member.residential_address ?? ""}
          />
        </div>
        <div className="mt-4">
          <Textarea
            label="A line about you"
            name="bio"
            defaultValue={member.bio ?? ""}
            placeholder="What you do, what you love — keep it warm."
            rows={3}
          />
        </div>
      </Card>

      <Card>
        <CardHeader
          title="Business"
          description="Members refer business to one another — share what you do."
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Business name"
            name="business_name"
            defaultValue={member.business_name ?? ""}
          />
          <Input
            label="Business type"
            name="business_type"
            defaultValue={member.business_type ?? ""}
            placeholder="e.g. Plumbing, Pharmacy, Catering"
          />
          <Input
            label="Business phone"
            name="business_phone"
            defaultValue={member.business_phone ?? ""}
          />
          <Input
            label="Business website"
            name="business_website"
            defaultValue={member.business_website ?? ""}
            placeholder="https://"
          />
        </div>
      </Card>

      <Card>
        <CardHeader
          title="Privacy"
          description="Choose what fellow members can see in the directory."
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <Checkbox
            name="privacy_show_phone"
            defaultChecked={member.privacy_show_phone}
            label="Show my phone"
            hint="So members can reach you directly."
          />
          <Checkbox
            name="privacy_show_email"
            defaultChecked={member.privacy_show_email}
            label="Show my email"
          />
          <Checkbox
            name="privacy_show_business"
            defaultChecked={member.privacy_show_business}
            label="Show my business"
            hint="Recommended — every member is a salesperson for every other."
          />
          <Checkbox
            name="privacy_show_address"
            defaultChecked={member.privacy_show_address}
            label="Show my address"
            hint="Off by default."
          />
        </div>
      </Card>

      <Card>
        <CardHeader title="Notifications" />
        <div className="grid gap-3 sm:grid-cols-2">
          <Checkbox
            name="notify_email"
            defaultChecked={member.notify_email}
            label="Email notifications"
            hint="Receipts, reminders, welfare updates."
          />
          <Checkbox
            name="notify_whatsapp"
            defaultChecked={member.notify_whatsapp}
            label="WhatsApp notifications"
            hint="Gentle nudges only — never spam."
          />
        </div>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" loading={isPending} size="lg">
          Save changes
        </Button>
      </div>
    </form>
  );
}
