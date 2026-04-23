import React, { useState, useEffect, useRef } from 'react';
import { Camera, User } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/hooks/useAuth';
import { getRoleDisplayText } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

const ProfilePage: React.FC = () => {
  const { profile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [editedProfile, setEditedProfile] = useState({
    name: profile?.name || '',
    email: profile?.email || '',
    phone_number: profile?.phone_number || '',
    country: profile?.country || '',
    city: profile?.city || '',
    address: profile?.address || '',
    bio: profile?.bio || '',
    designation: profile?.designation || '',
    avatar_url: profile?.avatar_url || '',
  });

  useEffect(() => {
    if (profile) {
      setEditedProfile({
        name: profile.name || '',
        email: profile.email || '',
        phone_number: profile.phone_number || '',
        country: profile.country || '',
        city: profile.city || '',
        address: profile.address || '',
        bio: profile.bio || '',
        designation: profile.designation || '',
        avatar_url: profile.avatar_url || '',
      });
    }
  }, [profile]);

  const handleSave = async () => {
    if (!profile?.user_id) return;
    
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          name: editedProfile.name,
          email: editedProfile.email,
          phone_number: editedProfile.phone_number,
          country: editedProfile.country,
          city: editedProfile.city,
          address: editedProfile.address,
          bio: editedProfile.bio,
          designation: editedProfile.designation,
          avatar_url: editedProfile.avatar_url,
        })
        .eq('user_id', profile.user_id);

      if (error) throw error;

      toast({
        title: "Profile updated",
        description: "Your profile has been successfully updated.",
      });
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      toast({
        title: "Error",
        description: "Failed to update profile. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleCancel = () => {
    setEditedProfile({
      name: profile?.name || '',
      email: profile?.email || '',
      phone_number: profile?.phone_number || '',
      country: profile?.country || '',
      city: profile?.city || '',
      address: profile?.address || '',
      bio: profile?.bio || '',
      designation: profile?.designation || '',
      avatar_url: profile?.avatar_url || '',
    });
    setIsEditing(false);
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !profile?.user_id) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file type",
        description: "Please select an image file.",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please select an image smaller than 5MB.",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    
    try {
      // Generate unique filename
      const fileExt = file.name.split('.').pop();
      const fileName = `${profile.user_id}/avatar.${fileExt}`;

      // Upload to Supabase storage
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, file, {
          upsert: true,
        });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);

      // Update profile with new avatar URL
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: data.publicUrl })
        .eq('user_id', profile.user_id);

      if (updateError) throw updateError;

      // Update local state
      setEditedProfile(prev => ({ ...prev, avatar_url: data.publicUrl }));

      toast({
        title: "Photo uploaded",
        description: "Your profile photo has been updated successfully.",
      });
    } catch (error) {
      console.error('Error uploading file:', error);
      toast({
        title: "Upload failed",
        description: "Failed to upload photo. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  const countries = [
    'United States', 'Canada', 'United Kingdom', 'Germany', 'France', 'Italy', 'Spain', 'Netherlands', 
    'Australia', 'Japan', 'South Korea', 'Singapore', 'India', 'Brazil', 'Mexico', 'Argentina'
  ];

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          {/* Profile Avatar Section */}
          <div className="flex flex-col items-center space-y-4 p-6 bg-muted/30 rounded-lg">
            <div className="relative">
              <Avatar className="w-24 h-24">
                <AvatarImage 
                  src={editedProfile.avatar_url || profile?.avatar_url} 
                  alt={profile?.name || 'Profile'} 
                />
                <AvatarFallback className="text-2xl bg-primary text-primary-foreground">
                  {profile?.name?.charAt(0)?.toUpperCase() || 'U'}
                </AvatarFallback>
              </Avatar>
            </div>
            
            <div className="text-center">
              <h3 className="text-lg font-semibold">{profile?.name}</h3>
              <p className="text-sm text-muted-foreground capitalize">
                {profile?.designation || getRoleDisplayText(profile?.role)}
              </p>
            </div>

            <Button 
              variant="outline" 
              size="sm" 
              className="w-full" 
              onClick={triggerFileUpload}
              disabled={isUploading}
            >
              <Camera className="w-4 h-4 mr-2" />
              {isUploading ? 'Uploading...' : 'Upload Photo'}
            </Button>
            
            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
          </div>

          {/* Navigation Tab */}
          <div className="space-y-2">
            <Button 
              variant="default" 
              className="w-full justify-start bg-primary text-primary-foreground"
            >
              <User className="w-4 h-4 mr-2" />
              Personal Info
            </Button>
          </div>
        </div>

        {/* Right Content */}
        <div className="lg:col-span-3">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-primary">Personal Information</h2>
                {!isEditing ? (
                  <Button onClick={() => setIsEditing(true)} variant="outline">
                    Edit Profile
                  </Button>
                ) : (
                  <div className="flex gap-2">
                    <Button onClick={handleCancel} variant="outline">
                      Cancel
                    </Button>
                  </div>
                )}
              </div>

              <div className="space-y-6">
                {/* First Row - Full Name and Email */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="fullname">Full Name</Label>
                    <Input
                      id="fullname"
                      value={editedProfile.name}
                      onChange={(e) => setEditedProfile(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Enter your full name"
                      disabled={!isEditing}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      value={editedProfile.email}
                      onChange={(e) => setEditedProfile(prev => ({ ...prev, email: e.target.value }))}
                      placeholder="Enter your email"
                      disabled={!isEditing}
                    />
                  </div>
                </div>

                {/* Second Row - Phone and Country */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      value={editedProfile.phone_number}
                      onChange={(e) => setEditedProfile(prev => ({ ...prev, phone_number: e.target.value }))}
                      placeholder="Enter your phone number"
                      disabled={!isEditing}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="country">Country</Label>
                    <Select 
                      value={editedProfile.country} 
                      onValueChange={(value) => setEditedProfile(prev => ({ ...prev, country: value }))}
                      disabled={!isEditing}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select country" />
                      </SelectTrigger>
                      <SelectContent>
                        {countries.map((country) => (
                          <SelectItem key={country} value={country}>
                            {country}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Third Row - Designation and City */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="designation">Designation</Label>
                    <Input
                      id="designation"
                      value={editedProfile.designation}
                      onChange={(e) => setEditedProfile(prev => ({ ...prev, designation: e.target.value }))}
                      placeholder="Enter your designation"
                      disabled={!isEditing}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      value={editedProfile.city}
                      onChange={(e) => setEditedProfile(prev => ({ ...prev, city: e.target.value }))}
                      placeholder="Enter your city"
                      disabled={!isEditing}
                    />
                  </div>
                </div>

                {/* Address */}
                <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <Input
                    id="address"
                    value={editedProfile.address}
                    onChange={(e) => setEditedProfile(prev => ({ ...prev, address: e.target.value }))}
                    placeholder="Enter your address"
                    disabled={!isEditing}
                  />
                </div>

                {/* Bio/Description */}
                <div className="space-y-2">
                  <Label htmlFor="bio">Bio/Description</Label>
                  <Textarea
                    id="bio"
                    value={editedProfile.bio}
                    onChange={(e) => setEditedProfile(prev => ({ ...prev, bio: e.target.value }))}
                    placeholder="Tell us about yourself..."
                    disabled={!isEditing}
                    className="min-h-[120px]"
                  />
                </div>

                {/* Save Button */}
                {isEditing && (
                  <div className="pt-4">
                    <Button onClick={handleSave} className="bg-primary hover:bg-primary/90">
                      Save Changes
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;