
const RecoLandingPage = () => {
    return (
        <div className="hero min-h-screen bg-gradient-to-br from-gray-700 via-gray-900 to-blue-950">
		    <div className="hero-content flex-col text-center">
                <div className="text-center text-neutral-content">
                    <h1 className="text-5xl font-bold">Forget Password</h1>
                    <p className="py-6 max-w-md">you have entered an invalid token. <br /> Please try again.</p>
                </div>
                {/* <div className="card w-full max-w-sm shrink-0 bg-base-100 shadow-2xl">
                    <p className="p-4">Please provide a valid token</p>
                </div> */}
            </div>
        </div>
    );
};

export default RecoLandingPage;