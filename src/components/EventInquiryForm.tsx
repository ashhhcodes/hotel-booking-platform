"use client";

import { useState, type FormEvent } from "react";
import { Calendar, CheckCircle2, Users } from "lucide-react";
import { supabase, type Inquiry } from "@/lib/supabase";

const VENUES = [
  "The Durbar Ballroom (Up to 250 guests)",
  "The Banyan Lawn (Up to 400 guests)",
  "The Boardroom (Up to 30 guests)",
  "Full Estate Buyout (40 Rooms + Venues)",
];

function formatDateInput(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default function EventInquiryForm() {
  const today = formatDateInput(new Date());

  const [venue, setVenue] = useState<string>(VENUES[0]);
  const [eventDate, setEventDate] = useState<string>(today);
  const [guestCount, setGuestCount] = useState<string>("120");
  const [name, setName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [message, setMessage] = useState<string>("");

  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedInquiry, setSubmittedInquiry] = useState<Inquiry | null>(
    null
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!name.trim() || !email.trim() || !phone.trim() || !message.trim()) {
      setErrorMsg(
        "Please complete your name, email, phone number, and event notes."
      );
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    const parsedGuests = Number(guestCount);
    if (!Number.isFinite(parsedGuests) || parsedGuests < 1 || parsedGuests > 500) {
      setErrorMsg("Estimated guest count must be between 1 and 500.");
      return;
    }

    if (!eventDate || eventDate < today) {
      setErrorMsg("Event date cannot be in the past.");
      return;
    }

    setSubmitting(true);

    const { data, error } = await supabase
      .from("inquiries")
      .insert([
        {
          inquiry_type: "event",
          name: name.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          subject: `Event Proposal: ${venue}`,
          message: message.trim(),
          event_date: eventDate,
          guest_count: parsedGuests,
        },
      ])
      .select()
      .single();

    setSubmitting(false);

    if (error || !data) {
      setErrorMsg(
        error?.message || "Unable to submit event inquiry. Please retry."
      );
      return;
    }

    setSubmittedInquiry(data as Inquiry);
  };

  if (submittedInquiry) {
    return (
      <div className="bg-[#FFFFFF] border border-[#E5DFD5] p-8 rounded-sm space-y-5">
        <div className="p-5 bg-[#F2EDE4] border border-[#1B3022]/25 rounded-sm space-y-3">
          <div className="flex items-center gap-2 text-[#1B3022]">
            <CheckCircle2 className="w-5 h-5" />
            <h3 className="font-serif text-2xl font-medium">
              Event Proposal Received
            </h3>
          </div>
          <p className="text-sm text-[#6E6A63]">
            Thank you,{" "}
            <strong className="text-[#1C1B19]">{submittedInquiry.name}</strong>.
            Our Banquets &amp; Private Gatherings Director will prepare a
            bespoke floor plan and seasonal menu quote within 24 hours.
          </p>
          <dl className="pt-3 border-t border-[#E5DFD5] space-y-1.5 text-xs font-mono">
            <div className="flex justify-between">
              <dt className="text-[#6E6A63]">Inquiry Reference</dt>
              <dd className="text-[#1B3022] font-semibold">
                EVT-{submittedInquiry.id.slice(0, 6).toUpperCase()}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#6E6A63]">Selected Venue</dt>
              <dd className="text-[#1C1B19]">{submittedInquiry.subject}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#6E6A63]">Preferred Date</dt>
              <dd className="text-[#1C1B19]">
                {submittedInquiry.event_date ?? "Flexible"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#6E6A63]">Estimated Guests</dt>
              <dd className="text-[#1C1B19]">
                {submittedInquiry.guest_count} Pax
              </dd>
            </div>
          </dl>
        </div>

        <button
          type="button"
          onClick={() => {
            setSubmittedInquiry(null);
            setMessage("");
          }}
          className="px-5 py-2.5 border border-[#1B3022] text-xs font-mono uppercase tracking-[0.14em] text-[#1B3022] hover:bg-[#1B3022] hover:text-[#FAF8F5] rounded-sm transition-colors cursor-pointer"
        >
          Submit Another Proposal
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-[#FFFFFF] border border-[#E5DFD5] p-6 sm:p-8 rounded-sm space-y-5"
    >
      <div className="pb-4 border-b border-[#E5DFD5]">
        <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#B08D57]">
          Bespoke Quotation
        </p>
        <h3 className="mt-1 font-serif text-2xl sm:text-3xl font-medium text-[#1C1B19]">
          Request an Event Proposal
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label
            htmlFor="evt-venue"
            className="block text-[10px] font-mono tracking-[0.16em] uppercase text-[#6E6A63]"
          >
            Preferred Venue *
          </label>
          <select
            id="evt-venue"
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            className="mt-1.5 w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm text-sm text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
          >
            {VENUES.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="evt-date"
            className="flex items-center gap-1.5 text-[10px] font-mono tracking-[0.16em] uppercase text-[#6E6A63]"
          >
            <Calendar className="w-3.5 h-3.5 text-[#B08D57]" />
            <span>Preferred Event Date *</span>
          </label>
          <input
            id="evt-date"
            type="date"
            min={today}
            required
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
            className="mt-1.5 w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm font-mono text-sm text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
          />
        </div>

        <div>
          <label
            htmlFor="evt-guests"
            className="flex items-center gap-1.5 text-[10px] font-mono tracking-[0.16em] uppercase text-[#6E6A63]"
          >
            <Users className="w-3.5 h-3.5 text-[#B08D57]" />
            <span>Estimated Guest Count *</span>
          </label>
          <input
            id="evt-guests"
            type="number"
            min={1}
            max={500}
            required
            value={guestCount}
            onChange={(e) => setGuestCount(e.target.value)}
            className="mt-1.5 w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm font-mono text-sm text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="evt-name"
            className="block text-[10px] font-mono tracking-[0.16em] uppercase text-[#6E6A63]"
          >
            Host or Organizer Name *
          </label>
          <input
            id="evt-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Vikram Singhania"
            className="mt-1.5 w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm text-sm text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
          />
        </div>

        <div>
          <label
            htmlFor="evt-email"
            className="block text-[10px] font-mono tracking-[0.16em] uppercase text-[#6E6A63]"
          >
            Email Address *
          </label>
          <input
            id="evt-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="host@company.com"
            className="mt-1.5 w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm text-sm text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
          />
        </div>

        <div>
          <label
            htmlFor="evt-phone"
            className="block text-[10px] font-mono tracking-[0.16em] uppercase text-[#6E6A63]"
          >
            Phone Number *
          </label>
          <input
            id="evt-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98200 11223"
            className="mt-1.5 w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm text-sm text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="evt-notes"
            className="block text-[10px] font-mono tracking-[0.16em] uppercase text-[#6E6A63]"
          >
            Event Format, Room Block &amp; Dining Notes *
          </label>
          <textarea
            id="evt-notes"
            rows={3}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Two-day leadership retreat requiring 18 Deluxe Garden rooms, AV setup, and courtyard welcome dinner..."
            className="mt-1.5 w-full px-3.5 py-2 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm text-sm text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
          />
        </div>
      </div>

      {errorMsg && (
        <p className="text-xs font-mono text-[#9B2C2C]">{errorMsg}</p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full py-3.5 bg-[#1B3022] hover:bg-[#264230] disabled:opacity-60 text-[#FAF8F5] text-xs font-medium tracking-[0.16em] uppercase rounded-sm transition-colors cursor-pointer"
      >
        {submitting ? "Submitting Proposal..." : "Submit Event Inquiry"}
      </button>
    </form>
  );
}
