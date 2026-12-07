import { useState } from "react";
import { CheckCircle2, ExternalLink, Send } from "lucide-react";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "./ui/dialog";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";

export function ApplicationDialog({ job, onOpenChange, onSubmit }) {
  const [sent, setSent] = useState(false);
  const [submitError, setSubmitError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    setSubmitError("");

    const formData = new FormData(event.currentTarget);
    const error = onSubmit({
      name: formData.get("name").trim(),
      email: formData.get("email").trim(),
      phone: formData.get("phone").trim(),
      intro: formData.get("intro").trim(),
      link: formData.get("link").trim(),
    });

    if (error) {
      setSubmitError(error);
      return;
    }

    setSent(true);
  }

  return (
    <Dialog open={Boolean(job)} onOpenChange={onOpenChange}>
      <DialogContent>
        {sent ? (
          <div className="py-5 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#e7f8c9] text-[#456b26]">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <DialogTitle className="mt-5 text-2xl font-semibold tracking-[-0.05em]">
              Application saved!
            </DialogTitle>
            <DialogDescription className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
              Your application for <span className="font-semibold text-ink">{job?.title}</span> at{" "}
              <span className="font-semibold text-ink">{job?.company}</span> is saved in this
              browser. It has not been delivered to the employer.
            </DialogDescription>
            <DialogClose asChild>
              <Button className="mt-6 w-full sm:w-auto">Done</Button>
            </DialogClose>
          </div>
        ) : (
          <>
            <div className="mb-6 pr-8">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                Apply for this role
              </p>
              <DialogTitle className="mt-2 text-2xl font-semibold tracking-[-0.05em]">
                {job?.title}
              </DialogTitle>
              <DialogDescription className="mt-1 text-sm text-muted">
                {job?.company} · {job?.city}
              </DialogDescription>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="application-name" className="mb-1.5 block text-sm font-medium">
                  Your name
                </label>
                <Input
                  id="application-name"
                  name="name"
                  autoComplete="name"
                  placeholder="e.g. Aanya Sharma"
                  required
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="application-email" className="mb-1.5 block text-sm font-medium">
                    Email
                  </label>
                  <Input
                    id="application-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="application-phone" className="mb-1.5 block text-sm font-medium">
                    Phone
                  </label>
                  <Input
                    id="application-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="+91 98765 43210"
                    required
                  />
                </div>
              </div>
              <div>
                <label htmlFor="application-intro" className="mb-1.5 block text-sm font-medium">
                  A short introduction
                </label>
                <Textarea
                  id="application-intro"
                  name="intro"
                  maxLength={500}
                  placeholder="Tell the team a little about yourself and why this role interests you."
                  required
                />
                <p className="mt-1.5 text-xs text-muted">Keep it brief, up to 500 characters.</p>
              </div>
              <div>
                <label htmlFor="application-link" className="mb-1.5 block text-sm font-medium">
                  Website or resume link
                </label>
                <div className="flex items-center rounded-xl border border-[#e5e9e3] px-3 focus-within:ring-2 focus-within:ring-ink/20">
                  <ExternalLink className="h-4 w-4 shrink-0 text-muted" />
                  <Input
                    id="application-link"
                    name="link"
                    type="url"
                    placeholder="https://"
                    className="h-11"
                    required
                  />
                </div>
              </div>

              {submitError && (
                <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
                  {submitError}
                </p>
              )}

              <div className="rounded-xl bg-[#f4f6f2] px-3.5 py-3 text-xs leading-5 text-muted">
                This demo saves your application on this device only. It won’t be sent to the
                employer without a connected application service.
              </div>
              <Button type="submit" className="w-full">
                <Send className="h-4 w-4" />
                Send application
              </Button>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
