import { useState, FormEvent } from 'react';
import { Upload, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { classifyComplaint } from '../lib/classifier';
import { LocationPicker } from './map/LocationPicker';
import { ComplaintCategory } from '../lib/database.types';

export function ComplaintForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    description: '',
    category: 'other'
  });
  const [image, setImage] = useState<File | null>(null);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [complaintId, setComplaintId] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (!location) {
        throw new Error('Please select a location on the map');
      }

      let imageUrl = null;

      if (image) {
        const fileExt = image.name.split('.').pop();
        const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
        const filePath = `complaints/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('complaint-images')
          .upload(filePath, image, {
            contentType: image.type,
            cacheControl: '3600',
            upsert: false
          });

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('complaint-images')
          .getPublicUrl(filePath);

        imageUrl = urlData.publicUrl;
      }

      const category = (formData.category === 'other'
        ? classifyComplaint(formData.description)
        : formData.category) as ComplaintCategory;

      const { data, error: insertError } = await supabase.from('complaints').insert({
        name: formData.name,
        email: formData.email,
        description: formData.description,
        category,
        status: 'open',
        latitude: location.lat,
        longitude: location.lng,
        address: null,
        image_url: imageUrl,
      }).select();

      if (insertError) throw insertError;

      if (data && data[0]) {
        setComplaintId(data[0].id);
      }

      setSuccess(true);
      setFormData({ name: '', email: '', phone: '', description: '', category: 'other' });
      setImage(null);
      setLocation(null);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit complaint');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-2xl mx-auto p-6 text-center">
        <div className="bg-white rounded-lg shadow-lg p-12 border-t-4 border-green">
          <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-6">
            <CheckCircle2 className="text-green h-10 w-10" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Complaint Registered!</h2>
          <p className="text-gray-600 mb-8 max-w-md mx-auto">
            Your complaint has been successfully submitted to the Municipal Corporation.
            We will review it shortly.
          </p>

          {complaintId && (
            <div className="bg-gray-50 p-4 rounded-lg inline-block mb-8">
              <span className="text-sm text-gray-500 block mb-1">Complaint Reference ID</span>
              <span className="text-xl font-mono font-bold text-navy">{complaintId.slice(0, 8).toUpperCase()}</span>
            </div>
          )}

          <button
            onClick={() => {
              setSuccess(false);
              setComplaintId(null);
            }}
            className="block w-full sm:w-auto mx-auto px-8 py-3 bg-navy text-white rounded-lg hover:bg-navy-light transition-colors font-medium shadow-md"
          >
            Lodge Another Complaint
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="relative bg-navy rounded-3xl overflow-hidden shadow-xl mx-4 lg:mx-0">
        <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy-light to-transparent opacity-90"></div>
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1570129477492-45c003edd2be?ixlib=rb-1.2.1&auto=format&fit=crop&w=1950&q=80')] bg-cover bg-center mix-blend-overlay"></div>
        <div className="relative px-8 py-12 md:py-16 text-white max-w-4xl">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Lodge Your Complaint</h2>
          <p className="text-lg md:text-xl text-gray-200 max-w-2xl">
            We are here to help. Your voice matters in making our city cleaner, safer, and better for everyone.
          </p>
          <div className="mt-8 flex gap-6 text-sm">
            <div className="flex flex-col">
              <span className="font-bold text-2xl text-saffron">1,247</span>
              <span className="text-gray-300">Resolved this month</span>
            </div>
            <div className="flex flex-col border-l border-gray-600 pl-6">
              <span className="font-bold text-2xl text-green">24h</span>
              <span className="text-gray-300">Avg. Response Time</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 lg:px-0">
        <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
          <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h3 className="font-bold text-lg text-gray-800">Complaint Details</h3>
            <span className="text-xs text-gray-500 uppercase tracking-wider font-semibold">New Submission</span>
          </div>

          <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-8">
            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3 text-red-700">
                <AlertCircle size={20} className="mt-0.5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-6">
              <h4 className="text-sm font-semibold text-navy uppercase tracking-wide border-b border-gray-100 pb-2">
                1. Personal Information
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-navy focus:border-transparent transition-shadow"
                    placeholder="Enter your name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email Name <span className="text-red-500">*</span></label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-navy focus:border-transparent transition-shadow"
                    placeholder="Enter your email"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <h4 className="text-sm font-semibold text-navy uppercase tracking-wide border-b border-gray-100 pb-2">
                2. Issue Details
              </h4>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Complaint Type</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-navy focus:border-transparent transition-shadow bg-white"
                >
                  <option value="other">General / Other</option>
                  <option value="pothole">Roads & Maintenance</option>
                  <option value="garbage">Garbage & Sanitation</option>
                  <option value="streetlight">Street Lighting</option>
                  <option value="water">Water Supply</option>
                  <option value="drainage">Drainage & Sewerage</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description <span className="text-red-500">*</span></label>
                <textarea
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-navy focus:border-transparent transition-shadow resize-none"
                  placeholder="Please describe the issue in detail..."
                />
                <p className="text-xs text-gray-500 mt-1 text-right">Min. 20 characters</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location <span className="text-red-500">*</span></label>
                <div className="bg-gray-50 p-2 rounded-lg border border-gray-200">
                  <LocationPicker onLocationSelect={(lat, lng) => setLocation({ lat, lng })} initialLocation={location} />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Upload Photo (Optional)</label>
                <label className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${image ? 'border-green-500 bg-green-50' : 'border-gray-300 hover:bg-gray-50'}`}>
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    {image ? (
                      <>
                        <CheckCircle2 className="w-8 h-8 text-green-500 mb-2" />
                        <p className="text-sm text-green-700 font-semibold">{image.name}</p>
                        <p className="text-xs text-green-600">Click to change</p>
                      </>
                    ) : (
                      <>
                        <Upload className="w-8 h-8 text-gray-400 mb-2" />
                        <p className="text-sm text-gray-500"><span className="font-semibold text-navy">Click to upload</span> or drag and drop</p>
                        <p className="text-xs text-gray-500">SVG, PNG, JPG or GIF (MAX. 5MB)</p>
                      </>
                    )}
                  </div>
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={(e) => setImage(e.target.files?.[0] || null)}
                  />
                </label>
              </div>
            </div>

            <div className="pt-4">
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-navy text-white rounded-lg hover:bg-navy-light disabled:bg-gray-400 disabled:cursor-not-allowed transition-all shadow-lg text-lg font-medium"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={24} />
                    <span>Submitting Complaint...</span>
                  </>
                ) : (
                  <span>Submit Complaint</span>
                )}
              </button>
              <p className="text-xs text-gray-500 text-center mt-4">
                By submitting this form, you agree to our Terms of Service and Privacy Policy.
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
