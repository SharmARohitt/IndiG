import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Github, Twitter, MessageCircle, Mail, Heart } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    Platform: [
      { label: 'Explore Art', path: '/explore' },
      { label: 'GeoMap', path: '/map' },
      { label: 'Marketplace', path: '/marketplace' },
      { label: 'Create', path: '/create' },
    ],
    Community: [
      { label: 'DAO Governance', path: '/dao' },
      { label: 'Artists', path: '/artists' },
      { label: 'About', path: '/about' },
      { label: 'Blog', path: '/blog' },
    ],
    Resources: [
      { label: 'Documentation', path: '/docs' },
      { label: 'Smart Contracts', path: '/contracts' },
      { label: 'API', path: '/api' },
      { label: 'Support', path: '/support' },
    ],
  };

  const socialLinks = [
    { icon: Twitter, href: 'https://twitter.com/indigart', label: 'Twitter' },
    { icon: Github, href: 'https://github.com/indig', label: 'GitHub' },
    { icon: MessageCircle, href: 'https://discord.gg/indig', label: 'Discord' },
    { icon: Mail, href: 'mailto:hello@indig.art', label: 'Email' },
  ];

  return (
    <footer className="relative mt-32 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-12">
          {/* Brand Section */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-accent-500 rounded-lg flex items-center justify-center shadow-lg shadow-primary-500/50">
                <span className="text-2xl font-bold text-white">I</span>
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-display font-bold gradient-text">IndiG</span>
                <span className="text-xs text-white/60">Indigenous Art</span>
              </div>
            </Link>
            
            <p className="text-white/70 mb-6 max-w-sm">
              Empowering indigenous artists through decentralized innovation. 
              Preserving cultural heritage on the blockchain.
            </p>

            {/* Social Links */}
            <div className="flex space-x-4">
              {socialLinks.map((social) => {
                const Icon = social.icon;
                return (
                  <motion.a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ scale: 1.1, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-10 h-10 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center transition-all duration-300 group"
                    aria-label={social.label}
                  >
                    <Icon size={18} className="text-white/70 group-hover:text-primary-400 transition-colors" />
                  </motion.a>
                );
              })}
            </div>
          </div>

          {/* Links Sections */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h3 className="text-white font-semibold mb-4">{category}</h3>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.path}>
                    <Link
                      to={link.path}
                      className="text-white/60 hover:text-primary-400 transition-colors duration-300 text-sm"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-white/10">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className="text-white/60 text-sm flex items-center">
              © {currentYear} IndiG. Made with{' '}
              <Heart size={14} className="mx-1 text-red-500 fill-current" />
              for indigenous communities
            </p>

            <div className="flex items-center space-x-6 text-sm">
              <Link to="/privacy" className="text-white/60 hover:text-primary-400 transition-colors">
                Privacy Policy
              </Link>
              <Link to="/terms" className="text-white/60 hover:text-primary-400 transition-colors">
                Terms of Service
              </Link>
              <Link to="/cookies" className="text-white/60 hover:text-primary-400 transition-colors">
                Cookies
              </Link>
            </div>
          </div>

          {/* Blockchain Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-8 flex justify-center"
          >
            <div className="glass-effect px-6 py-3 rounded-full border border-white/10 flex items-center space-x-3">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-sm text-white/70">
                Secured by <span className="text-primary-400 font-semibold">Stacks</span> & <span className="text-orange-400 font-semibold">Bitcoin</span>
              </span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Decorative Elements */}
      <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-primary-500/50 to-transparent" />
    </footer>
  );
};

export default Footer;
