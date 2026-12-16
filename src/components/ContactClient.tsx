"use client";

import { useState, useEffect, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, ChevronDown, Send } from "lucide-react";
import { supabase, type Inquiry } from "@/lib/supabase";

const FAQ_ITEMS = [
  {
    question: "What are standard check-in and check-out hours, and is early check-in possible?",
    answer:
      "Standard check-in opens at 2:00 PM (14:00) and check-out is 11:00 AM (11:00). Complimentary luggage storage and access to the Co-Working Library and Courtyard Restaurant are available on arrival. Early check-in from 10:00 AM is accommodated subject to room readiness.",
  },
  {
    question: "Do you offer valet parking and electric vehicle charging?",
    answer:
      "Yes. Shaded valet parking is complimentary for all resident guests and Courtyard diners. Our west wing features three 22 kW Type-2 AC wallboxes and one 60 kW CCS2 DC fast charger.",
  },
  {
    question: "Is there a dress code at The Courtyard Restaurant?",
    answer:
      "Smart casual attire is requested during dinner service (7:00 PM – 11:00 PM). Resort linen and relaxed daytime wear are welcome for veranda breakfast and courtyard lunch.",
  },
  {
    question: "What is your pet policy?",
    answer:
      "Well-behaved dogs under 15 kg are welcome in ground-floor Standard Heritage rooms upon prior notice at booking. Guide and service animals are welcomed across all floors without restriction.",
  },
  {
    question: "How do airport chauffeur transfers work?",
    answer:
      "You can add an Airport Sedan Pickup (₹1,200 one-way) directly inside Step 2 of the /book checkout flow, or share your flight details with our 24-hour concierge desk after booking.",
  },
  {
    question: "What is your reservation cancellation policy?",
    answer:
      "Confirmed reservations can be cancelled online anytime via /bookings using your Booking Reference and registered email address. Cancelling immediately releases your assigned room back into live inventory.",
  },
];

export default function ContactClient() {
  const searchParams = useSearchParams();
  const querySubject = searchParams.get("subject") ?? "";

  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState(querySubject);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (querySubject) {
      setSubject(querySubject);
    }
  }, [querySubject]);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<Inquiry | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (
      !name.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !subject.trim() ||
      !message.trim()
    ) {
      setErrorMsg("Please fill out all required fields before sending.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    setSubmitting(true);

    const { data, error } = await supabase
      .from("inquiries")
      .insert([
        {
          inquiry_type: "contact",
          name: name.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          subject: subject.trim(),
          message: message.trim(),
          event_date: null,
          guest_count: null,
        },
      ])
      .select()
      .single();

    setSubmitting(false);

    if (error || !data) {
      setErrorMsg(
        error?.message || "Unable to send your message. Please try again."
      );
      return;
    }

    setSubmitted(data as Inquiry);
  };

  return (
    <div className="space-y-16">
      {/* Main Grid: Contact Form + FAQ Accordion */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left 6 Columns: Direct Message Form */}
        <div className="lg:col-span-6">
          {submitted ? (
            <div className="bg-[#FFFFFF] border border-[#E5DFD5] p-8 rounded-sm space-y-5">
              <div className="p-5 bg-[#F2EDE4] border border-[#1B3022]/25 rounded-sm space-y-3">
                <div className="flex items-center gap-2 text-[#1B3022]">
                  <CheckCircle2 className="w-5 h-5" />
                  <h2 className="font-serif text-2xl font-medium">
                    Message Delivered to Concierge
                  </h2>
                </div>
                <p className="text-sm text-[#6E6A63]">
                  Thank you,{" "}
                  <strong className="text-[#1C1B19]">{submitted.name}</strong>.
                  Our 24-hour desk has logged your inquiry regarding{" "}
                  <strong className="text-[#1C1B19]">
                    {submitted.subject}
                  </strong>
                  .
                </p>
                <p className="font-mono text-xs text-[#1B3022]">
                  Reference: MSG-{submitted.id.slice(0, 6).toUpperCase()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(null);
                  setMessage("");
                }}
                className="px-5 py-2.5 border border-[#1B3022] text-xs font-mono uppercase tracking-[0.14em] text-[#1B3022] hover:bg-[#1B3022] hover:text-[#FAF8F5] rounded-sm transition-colors cursor-pointer"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="bg-[#FFFFFF] border border-[#E5DFD5] p-6 sm:p-8 rounded-sm space-y-5"
            >
              <div className="pb-4 border-b border-[#E5DFD5]">
                <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#B08D57]">
                  24-Hour Concierge Desk
                </p>
                <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-medium text-[#1C1B19]">
                  Send a Message
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="contact-name"
                    className="block text-[10px] font-mono tracking-[0.16em] uppercase text-[#6E6A63]"
                  >
                    Your Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Priya Nair"
                    className="mt-1.5 w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm text-sm text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-[10px] font-mono tracking-[0.16em] uppercase text-[#6E6A63]"
                  >
                    Email *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="priya@example.com"
                    className="mt-1.5 w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm text-sm text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block text-[10px] font-mono tracking-[0.16em] uppercase text-[#6E6A63]"
                  >
                    Phone *
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98200 12345"
                    className="mt-1.5 w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm text-sm text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="contact-subject"
                    className="block text-[10px] font-mono tracking-[0.16em] uppercase text-[#6E6A63]"
                  >
                    Subject *
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Airport Transfer, Experience Slot, or Room Inquiry"
                    className="mt-1.5 w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E5DFD5] rounded-sm text-sm text-[#1C1B19] focus:outline-none focus:border-[#1B3022]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="contact-message"
                    className="block text-[10px] font-mono tracking-[0.16em] uppercase text-[#6E6A63]"
                  >
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your preferred dates, dietary preferences, or concierge request..."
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
                className="w-full py-3.5 bg-[#1B3022] hover:bg-[#264230] disabled:opacity-60 text-[#FAF8F5] text-xs font-medium tracking-[0.16em] uppercase rounded-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5 text-[#B08D57]" />
                <span>{submitting ? "Sending..." : "Send Message"}</span>
              </button>
            </form>
          )}
        </div>

        {/* Right 6 Columns: Interactive FAQ Accordion */}
        <div className="lg:col-span-6 space-y-5">
          <div>
            <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#B08D57]">
              Guest Information
            </p>
            <h2 className="mt-1 font-serif text-3xl font-medium text-[#1C1B19]">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="border border-[#E5DFD5] bg-[#FFFFFF] divide-y divide-[#E5DFD5] rounded-sm">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.question}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#FAF8F5] transition-colors cursor-pointer"
                  >
                    <span className="font-serif text-lg font-medium text-[#1C1B19]">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#B08D57] shrink-0 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 text-sm text-[#6E6A63] leading-relaxed">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
