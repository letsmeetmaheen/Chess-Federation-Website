import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { MapPin, Mail, Phone, Facebook, Youtube, MessageCircle, UserPlus, Trophy, Users, CheckCircle2 } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { useData } from '../contexts/DataContext';
import { toast } from 'sonner';
import { ImageWithFallback } from './figma/ImageWithFallback';

export default function Contact() {
  const { settings, addContactMessage, committeeMembers } = useData();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  });
  const [isSending, setIsSending] = useState(false);
  const [sentSuccessfully, setSentSuccessfully] = useState(false);
  const [showJoinForm, setShowJoinForm] = useState(false);
  const [showSponsorProfile, setShowSponsorProfile] = useState(false);
  const [isSubmittingJoin, setIsSubmittingJoin] = useState(false);
  const [joinSubmitted, setJoinSubmitted] = useState(false);
  const [joinForm, setJoinForm] = useState({ name: '', email: '', phone: '', role: 'Player', about: '' });

  const hotlineNumber = settings?.contact?.phone || '01718910959';
  const sponsorName = settings?.sponsor_name || 'মোঃ নাদিম';
  const sponsorMember = committeeMembers.find(member => member.name === sponsorName);
  const sponsorPhoto = settings?.sponsor_photo_url || sponsorMember?.photo_url;
  const sponsorTitle = sponsorMember?.title || 'Tournament Sponsor';
  const whatsappUrl = 'https://wa.me/8801718910959?text=Hello%20Association%20of%20Chess%20Players%2C%20Dinajpur%2C%20Bangladesh';
  const whatsappLink = `https://wa.me/8801718910959?text=${encodeURIComponent('Hello Association of Chess Players, Dinajpur, Bangladesh')}`;

  const contactInfo = [
    {
      icon: <MapPin className="w-6 h-6" />,
      title: 'Office Location',
      content: settings?.contact?.address || 'Dinajpur, Bangladesh',
      color: 'from-red-500 to-red-600',
      href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings?.contact?.address || 'Dinajpur, Bangladesh')}`,
    },
    {
      icon: <Mail className="w-6 h-6" />,
      title: 'Email Address',
      content: settings?.contact?.email || 'admin@dinajpurchess.org',
      color: 'from-blue-500 to-blue-600',
      href: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(settings?.contact?.email || 'admin@dinajpurchess.org')}`,
    },
    {
      icon: <Phone className="w-6 h-6" />,
      title: 'Hotline',
      content: hotlineNumber,
      color: 'from-green-500 to-green-600',
      href: `tel:${hotlineNumber.replace(/[^\d+]/g, '')}`,
    },
  ];

  const actionButtons = [
    {
      icon: <UserPlus className="w-6 h-6" />,
      title: 'Join as Member',
      description: 'Become part of our chess family',
      color: 'from-yellow-500 to-yellow-600',
    },
    {
      icon: <Trophy className="w-6 h-6" />,
      title: 'Sponsor a Tournament',
      description: 'Support chess development',
      color: 'from-purple-500 to-purple-600',
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: 'Volunteer With Us',
      description: 'Help organize events',
      color: 'from-blue-500 to-blue-600',
    },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSending) return;
    setIsSending(true);
    setSentSuccessfully(false);
    try {
      const saved = await addContactMessage(formData);
      if (!saved) {
        toast.error('Message could not be sent. Please try again.');
        return;
      }
      setSentSuccessfully(true);
      toast.success('Message sent successfully. We will contact you soon.');
      setFormData({ name: '', email: '', phone: '', message: '' });
    } finally {
      setIsSending(false);
    }
  };

  const handleJoinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingJoin) return;
    setIsSubmittingJoin(true);
    try {
      const saved = await addContactMessage({
        name: joinForm.name,
        email: joinForm.email,
        phone: joinForm.phone,
        message: `[MEMBERSHIP_APPLICATION]\n${JSON.stringify({ role: joinForm.role, about: joinForm.about })}`,
      });
      if (!saved) {
        toast.error('Your application could not be sent. Please try again.');
        return;
      }
      setJoinSubmitted(true);
      toast.success('Your membership application has been sent.');
    } finally {
      setIsSubmittingJoin(false);
    }
  };

  return (
    <section id="contact" className="py-20 bg-white dark:bg-gray-900 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 opacity-5">
        <motion.div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(circle at center, #000 2px, transparent 2px)`,
            backgroundSize: '50px 50px',
          }}
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 10, repeat: Infinity }}
        />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl text-gray-900 dark:text-white mb-4">
            Get in <span className="bg-gradient-to-r from-purple-600 via-blue-600 to-amber-500 bg-clip-text text-transparent">Touch</span>
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-400">
            Join our community and be part of something extraordinary
          </p>
        </motion.div>

        {/* Contact Info Cards */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {contactInfo.map((info, index) => {
            const isHotline = info.title === 'Hotline';
            const displayPhone = isHotline ? '01718910959' : info.content;
            const cardContent = (
              <div className="glass-royal rounded-2xl p-8 shadow-xl hover:shadow-2xl gel-transition text-center relative overflow-hidden royal-glow">
                <motion.div
                  className="absolute inset-0 bg-gradient-to-br from-purple-400/0 to-purple-400/0 group-hover:from-purple-400/15 group-hover:to-blue-400/10 liquid-morph"
                  transition={{ duration: 0.3 }}
                />
                <motion.div
                  whileHover={{ scale: 1.2, rotate: 360 }}
                  transition={{ duration: 0.5 }}
                  className={`inline-flex p-4 rounded-xl bg-gradient-to-br ${info.color} text-white mb-4 shadow-lg`}
                >
                  {info.icon}
                </motion.div>
                
                <h3 className="text-xl text-gray-900 dark:text-white mb-2">
                  {info.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400">{displayPhone}</p>
              </div>
            );

            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -10 }}
                className="group"
              >
                {info.href ? (
                  <a
                    href={info.href}
                    target={info.href.startsWith('http') ? '_blank' : undefined}
                    rel={info.href.startsWith('http') ? 'noreferrer' : undefined}
                    aria-label={isHotline ? `Call ${displayPhone}` : undefined}
                    className="block"
                  >
                    {cardContent}
                  </a>
                ) : (
                  cardContent
                )}
              </motion.div>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-2 gap-12 mb-16">
          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <div className="glass-royal rounded-2xl p-8 shadow-2xl royal-glow">
              <h3 className="text-3xl text-gray-900 dark:text-white mb-6">
                Send us a Message
              </h3>

              <AnimatePresence>
                {sentSuccessfully && (
                  <motion.div
                    role="status"
                    aria-live="polite"
                    initial={{ opacity: 0, y: -12, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.97 }}
                    transition={{ type: 'spring', stiffness: 280, damping: 20 }}
                    className="mb-6 flex items-center gap-3 rounded-xl border border-green-300 bg-green-50 p-4 text-green-800 shadow-sm dark:border-green-800 dark:bg-green-950/40 dark:text-green-300"
                  >
                    <motion.span
                      initial={{ scale: 0.5, rotate: -25 }}
                      animate={{ scale: [0.5, 1.15, 1], rotate: 0 }}
                      transition={{ duration: 0.45 }}
                    >
                      <CheckCircle2 className="h-7 w-7" />
                    </motion.span>
                    <span className="font-semibold">Message sent successfully!</span>
                  </motion.div>
                )}
              </AnimatePresence>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <Label htmlFor="name" className="text-gray-700 dark:text-gray-300">
                    Full Name
                  </Label>
                  <motion.div whileFocus={{ scale: 1.02 }}>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Enter your name"
                      required
                      className="mt-2"
                    />
                  </motion.div>
                </div>

                <div>
                  <Label htmlFor="email" className="text-gray-700 dark:text-gray-300">
                    Email Address
                  </Label>
                  <motion.div whileFocus={{ scale: 1.02 }}>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="Enter your email"
                      required
                      className="mt-2"
                    />
                  </motion.div>
                </div>

                <div>
                  <Label htmlFor="phone" className="text-gray-700 dark:text-gray-300">
                    Phone Number
                  </Label>
                  <motion.div whileFocus={{ scale: 1.02 }}>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="Enter your phone"
                      className="mt-2"
                    />
                  </motion.div>
                </div>

                <div>
                  <Label htmlFor="message" className="text-gray-700 dark:text-gray-300">
                    Message
                  </Label>
                  <motion.div whileFocus={{ scale: 1.02 }}>
                    <Textarea
                      id="message"
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Tell us how we can help..."
                      className="mt-2 min-h-[120px]"
                      required
                    />
                  </motion.div>
                </div>

                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Button
                    type="submit"
                    disabled={isSending}
                    className="w-full bg-gradient-to-r from-purple-600 via-blue-600 to-purple-600 hover:from-purple-700 hover:via-blue-700 hover:to-purple-700 text-white py-6 shadow-xl relative overflow-hidden group royal-glow disabled:cursor-wait disabled:opacity-70"
                  >
                    <motion.span
                      className="absolute inset-0 bg-gradient-to-r from-purple-400 via-blue-400 to-amber-400 shimmer-effect"
                      initial={{ x: '-100%' }}
                      whileHover={{ x: '100%' }}
                      transition={{ duration: 0.5 }}
                    />
                    <span className="relative">{isSending ? 'Sending...' : 'Send Message'}</span>
                  </Button>
                </motion.div>
              </form>
            </div>
          </motion.div>

          {/* Map & Social Links */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="space-y-8"
          >
            <div className="relative h-64 overflow-hidden rounded-2xl shadow-xl">
              <iframe
                title="Google Maps: Dinajpur, Bangladesh"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(settings?.contact?.address || 'Dinajpur, Bangladesh')}&z=12&output=embed`}
                className="h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings?.contact?.address || 'Dinajpur, Bangladesh')}`}
                target="_blank"
                rel="noreferrer"
                className="absolute bottom-4 left-4 rounded-lg bg-white/95 px-4 py-3 text-sm font-medium text-gray-900 shadow-lg backdrop-blur-sm dark:bg-gray-900/95 dark:text-white"
              >
                {settings?.contact?.address || 'Dinajpur, Bangladesh'}
              </a>
            </div>

            {/* Social Media Links */}
            <div className="glass-royal rounded-2xl p-6 shadow-xl royal-glow">
              <h4 className="text-2xl text-gray-900 dark:text-white mb-6">
                Connect With Us
              </h4>
              
              <div className="space-y-4">
                {[
                  { icon: <Facebook className="w-6 h-6" />, name: 'Facebook', color: 'hover:bg-blue-600', href: 'https://www.facebook.com/akmal.hossain.395' },
                  { icon: <Youtube className="w-6 h-6" />, name: 'YouTube', color: 'hover:bg-red-600', href: 'https://youtube.com' },
                  { icon: <MessageCircle className="w-6 h-6" />, name: 'WhatsApp', color: 'hover:bg-green-600', href: whatsappLink },
                ].map((social, index) => (
                  <motion.a
                    key={index}
                    href={social.href}
                    target={social.name !== 'WhatsApp' && social.href.startsWith('http') ? '_blank' : undefined}
                    rel={social.name !== 'WhatsApp' && social.href.startsWith('http') ? 'noreferrer' : undefined}
                    whileHover={{ scale: 1.05, x: 10 }}
                    whileTap={{ scale: 0.95 }}
                    className={`w-full flex items-center gap-4 p-4 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 ${social.color} hover:text-white transition-all group`}
                  >
                    <motion.div
                      whileHover={{ rotate: 360 }}
                      transition={{ duration: 0.5 }}
                    >
                      {social.icon}
                    </motion.div>
                    <span>{social.name}</span>
                    <motion.div
                      className="ml-auto"
                      initial={{ x: 0 }}
                      whileHover={{ x: 5 }}
                    >
                      →
                    </motion.div>
                  </motion.a>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Action Buttons */}
        <div className="grid md:grid-cols-3 gap-8">
          {actionButtons.map((action, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -10 }}
            >
              <div
                className={`relative group ${action.title === 'Join as Member' || action.title === 'Sponsor a Tournament' ? 'cursor-pointer' : ''}`}
                role={action.title === 'Join as Member' || action.title === 'Sponsor a Tournament' ? 'button' : undefined}
                tabIndex={action.title === 'Join as Member' || action.title === 'Sponsor a Tournament' ? 0 : undefined}
                onClick={() => {
                  if (action.title === 'Join as Member') {
                    setJoinSubmitted(false);
                    setShowJoinForm(true);
                  }
                  if (action.title === 'Sponsor a Tournament') setShowSponsorProfile(true);
                }}
                onKeyDown={(event) => {
                  if ((action.title === 'Join as Member' || action.title === 'Sponsor a Tournament') && (event.key === 'Enter' || event.key === ' ')) {
                    event.preventDefault();
                    if (action.title === 'Join as Member') {
                      setJoinSubmitted(false);
                      setShowJoinForm(true);
                    }
                    if (action.title === 'Sponsor a Tournament') setShowSponsorProfile(true);
                  }
                }}
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${action.color} rounded-2xl blur opacity-50 group-hover:opacity-75 gel-transition liquid-morph`} />
                <div className="relative glass-royal rounded-2xl p-8 hover:border-transparent gel-transition">
                  <motion.div
                    whileHover={{ scale: 1.2, rotate: 360 }}
                    transition={{ duration: 0.5 }}
                    className={`inline-flex p-4 rounded-xl bg-gradient-to-br ${action.color} text-white mb-4 shadow-lg`}
                  >
                    {action.icon}
                  </motion.div>
                  <h3 className="text-xl text-gray-900 dark:text-white mb-2">
                    {action.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {action.description}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {showJoinForm && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/65 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget && !isSubmittingJoin) setShowJoinForm(false);
            }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="join-form-title"
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 260, damping: 24 }}
              className="relative my-8 w-full max-w-xl rounded-2xl border border-purple-300/40 bg-white p-6 shadow-2xl dark:bg-gray-900 sm:p-8"
            >
              <button
                type="button"
                aria-label="Close membership form"
                onClick={() => !isSubmittingJoin && setShowJoinForm(false)}
                className="absolute right-4 top-4 rounded-full p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-gray-800 dark:hover:text-white"
              >
                <span aria-hidden="true" className="text-2xl leading-none">×</span>
              </button>

              {joinSubmitted ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="py-8 text-center"
                >
                  <motion.div
                    initial={{ scale: 0.5, rotate: -20 }}
                    animate={{ scale: [0.5, 1.15, 1], rotate: 0 }}
                    transition={{ duration: 0.5 }}
                    className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-full bg-green-100 text-3xl text-green-700 dark:bg-green-900/40 dark:text-green-300"
                  >
                    <CheckCircle2 className="h-9 w-9" />
                  </motion.div>
                  <h3 id="join-form-title" className="mb-2 text-2xl font-bold text-gray-900 dark:text-white">Application sent!</h3>
                  <p className="mb-6 text-gray-600 dark:text-gray-300">Thanks for wanting to join our chess community. Our team will contact you soon.</p>
                  <Button type="button" onClick={() => setShowJoinForm(false)} className="bg-purple-600 text-white hover:bg-purple-700">Done</Button>
                </motion.div>
              ) : (
                <>
                  <h3 id="join-form-title" className="mb-2 pr-10 text-2xl font-bold text-gray-900 dark:text-white">Join our chess community</h3>
                  <p className="mb-6 text-gray-600 dark:text-gray-300">Tell us a little about yourself and how you would like to join the team.</p>
                  <form onSubmit={handleJoinSubmit} className="space-y-4">
                    <div>
                      <Label htmlFor="join-name" className="text-gray-700 dark:text-gray-300">Full name</Label>
                      <Input id="join-name" required value={joinForm.name} onChange={e => setJoinForm({ ...joinForm, name: e.target.value })} placeholder="Your name" className="mt-1" />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <Label htmlFor="join-email" className="text-gray-700 dark:text-gray-300">Email</Label>
                        <Input id="join-email" type="email" required value={joinForm.email} onChange={e => setJoinForm({ ...joinForm, email: e.target.value })} placeholder="you@example.com" className="mt-1" />
                      </div>
                      <div>
                        <Label htmlFor="join-phone" className="text-gray-700 dark:text-gray-300">Phone</Label>
                        <Input id="join-phone" type="tel" value={joinForm.phone} onChange={e => setJoinForm({ ...joinForm, phone: e.target.value })} placeholder="Your phone number" className="mt-1" />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="join-role" className="text-gray-700 dark:text-gray-300">I would like to join as</Label>
                      <select id="join-role" value={joinForm.role} onChange={e => setJoinForm({ ...joinForm, role: e.target.value })} className="mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-gray-900 outline-none focus:ring-2 focus:ring-purple-500 dark:border-gray-700 dark:bg-gray-950 dark:text-white">
                        <option>Player</option>
                        <option>Volunteer</option>
                        <option>Coach</option>
                        <option>Other</option>
                      </select>
                    </div>
                    <div>
                      <Label htmlFor="join-about" className="text-gray-700 dark:text-gray-300">Tell us about yourself</Label>
                      <Textarea id="join-about" required value={joinForm.about} onChange={e => setJoinForm({ ...joinForm, about: e.target.value })} placeholder="Your chess experience or how you would like to contribute..." className="mt-1 min-h-24" />
                    </div>
                    <Button type="submit" disabled={isSubmittingJoin} className="w-full bg-gradient-to-r from-purple-600 to-blue-600 py-5 text-white hover:from-purple-700 hover:to-blue-700 disabled:opacity-60">
                      {isSubmittingJoin ? 'Sending application...' : 'Join us'}
                    </Button>
                  </form>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showSponsorProfile && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/65 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setShowSponsorProfile(false);
            }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="sponsor-profile-title"
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 260, damping: 24 }}
              className="relative w-full max-w-md rounded-2xl border border-amber-300/50 bg-white p-7 text-center shadow-2xl dark:bg-gray-900"
            >
              <button
                type="button"
                aria-label="Close sponsor profile"
                onClick={() => setShowSponsorProfile(false)}
                className="absolute right-4 top-4 rounded-full p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-gray-800 dark:hover:text-white"
              >
                <span aria-hidden="true" className="text-2xl leading-none">×</span>
              </button>
              <div className="mx-auto mb-5 grid h-40 w-40 place-items-center overflow-hidden rounded-full border-4 border-amber-400 bg-amber-50 shadow-lg shadow-amber-500/20 dark:bg-gray-800">
                {sponsorPhoto ? (
                  <ImageWithFallback src={sponsorPhoto} alt={sponsorName} className="h-full w-full object-contain" />
                ) : (
                  <span className="text-4xl font-bold text-amber-800 dark:text-amber-200">{sponsorName.slice(0, 2)}</span>
                )}
              </div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-200 to-yellow-100 px-4 py-1.5 font-semibold text-amber-950">
                <Trophy className="h-5 w-5 text-amber-700" /> Tournament Sponsor
              </div>
              <h3 id="sponsor-profile-title" className="text-2xl font-bold text-gray-900 dark:text-white">{sponsorName}</h3>
              <p className="mt-1 text-purple-600 dark:text-purple-300">{sponsorTitle}</p>
              <p className="mt-4 text-gray-600 dark:text-gray-300">Support chess tournaments and help our players reach their next move.</p>
              <Button type="button" onClick={() => setShowSponsorProfile(false)} className="mt-6 bg-gradient-to-r from-purple-600 to-blue-600 text-white">Close</Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
