# ComplaintGov

![License](https://img.shields.io/badge/license-MIT-blue.svg) ![Status](https://img.shields.io/badge/status-active-success.svg)

**ComplaintGov** is a modern civic complaint management platform designed for municipalities to efficiently collect, track, and resolve citizen complaints. Built with a focus on usability and transparency, it bridges the gap between citizens and local governance.

## 🌟 Features

- **📱 Public Complaint Submission**: Easy-to-use interface for citizens to submit complaints with descriptions and photos.
- **🤖 AI-Powered Auto-Classification**: Automatically categorizes complaints (e.g., Pothole, Streetlight, Garbage) using AI, reducing manual triage.
- **📍 Precise Location Capture**: Integrates with browser geolocation to pinpoint exact complaint locations.
- **📷 Evidence Management**: Secure image uploads powered by Supabase Storage.
- **🛡️ Admin Dashboard**: Comprehensive dashboard for officials to view, filter, and manage complaints.
- **🔄 Real-time Updates**: Live status tracking from "Open" to "Resolved" using Supabase Realtime.
- **🔒 Secure Authentication**: Robust role-based access control (RBAC) via Supabase Auth.

## 📸 Screenshots

<!-- Add screenshots here -->
*(Screenshots coming soon)*

| Dashboard View | Complaint Form |
|:---:|:---:|
| ![Dashboard](https://placehold.co/600x400/png?text=Dashboard+View) | ![Form](https://placehold.co/600x400/png?text=Complaint+Form) |

## 🛠️ Tech Stack

- **Frontend**: [React 18](https://reactjs.org/) + [TypeScript](https://www.typescriptlang.org/) + [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) + [Lucide React](https://lucide.dev/) (Icons)
- **Database**: [Supabase](https://supabase.com/) (PostgreSQL)
- **Storage**: Supabase Storage
- **Auth**: Supabase Auth

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- A Supabase project

### Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/theyaqub/ComplaintGov.git
    cd ComplaintGov
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Configure Environment**
    Create a `.env` file in the root directory and add your Supabase credentials:
    ```env
    VITE_SUPABASE_URL=your_supabase_url
    VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
    ```

4.  **Run Locally**
    ```bash
    npm run dev
    ```
    Visit `http://localhost:5173`.

## 📦 Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Vercel/Netlify
1.  Push code to GitHub.
2.  Import project into your preferred hosting provider.
3.  Add environment variables.
4.  Deploy!

## 🤝 Contributing
Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
