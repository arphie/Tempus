import UserProfile, { UserData, UserProfileData } from "@/components/UserProfile/UserProfile";
import { getUserProfile } from "@/lib/data/user-module";
import { isTokenOlderThan12Hours } from "@/lib/data/company";
import { redirect } from 'next/navigation';

const Profile = async () => {
    let userData: UserData | null = null;
    let profilesData: UserProfileData[] = [];

    // Fetch initial projects for the company
    if (await isTokenOlderThan12Hours()) {
        redirect('/logout');
    }

    try {
        // Fetch data directly on the server
        const data = await getUserProfile();
        // Assuming the API returns { user: UserData, profiles: UserProfileData[] }
        console.log(data)
        userData = data;
        profilesData = data.profiles;
    } catch (error: any) {
        // Handle errors, e.g., by showing an error message
        return <div>Error: {error.message}</div>;
    }

    if (!userData) return <div>No user data found.</div>;

    return (
        <UserProfile
            initialUserData={userData}
            initialProfiles={profilesData}
        />
    );
};

export default Profile;