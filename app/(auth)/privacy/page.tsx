const PrivacyPage = () => {
    return (
        <div className="hero min-h-screen bg-gradient-to-br from-gray-700 via-gray-900 to-blue-950">
            <div className="d-privacy-page w-[990px] mx-auto">
                <div className="d-privacy-page-inner text-white py-30">
                    <h1 className="text-5xl mb-12">Privacy Policy</h1>
                    <div className="mb-6">
                        <h2 className="text-2xl mb-3">Introduction</h2>
                        <p className="mb-3 ml-6">Welcome to BasicsHQ, developed by Upward Insights. We are committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our Google Chrome extension.</p>
                    </div>
                    <div className="mb-6">
                        <h2 className="text-2xl mb-3">Information We Collect</h2>
                        <p className="mb-3 ml-6">Our extension does not collect, transmit, or store any personal data or browsing history on external servers. All operations are performed locally on your device.</p>
                    </div>
                    <div className="mb-6">
                        <h2 className="text-2xl mb-3">How We Use Your Information</h2>
                        <p className="mb-3 ml-6">We use the information we collect strictly for the following reasons.</p>
                        <p className="mb-3 ml-6">To provide, operate, and maintain the extension's core features.</p>
                        <p className="mb-3 ml-6">To authenticate users and sync data with the BasicsHQ dashboard.</p>
                    </div>
                    <div className="mb-6">
                        <h2 className="text-2xl mb-3">Data Sharing and Disclosure</h2>
                        <p className="mb-3 ml-6">We do not sell, trade, or rent your personal information to third parties. We will only share data under the following circumstances:</p>
                        <p className="mb-3 ml-6">Service Providers: We may share data with trusted third-party services (like our secure database providers) strictly to facilitate our own services.</p>
                        <p className="mb-3 ml-6">Legal Requirements: We may disclose your information if required to do so by law or in response to valid requests by public authorities.</p>
                    </div>

                    <div className="mb-6">
                        <h2 className="text-2xl mb-3">Data Security</h2>
                        <p className="mb-3 ml-6"> We implement industry-standard security measures to protect your personal information. Data transmitted between the extension and our servers is encrypted using standard HTTPS/TLS protocols. However, no method of transmission over the internet or electronic storage is 100% secure, and we cannot guarantee absolute security.
                        </p>
                    </div>


                    <div className="mb-6">
                        <h2 className="text-2xl mb-3">Your Rights and Control</h2>
                        <p className="mb-3 ml-6">You have full control over your data, you can:</p>
                        <p className="mb-3 ml-6">Clear the extension's data directly from your browser settings or the extension's options page.</p>
                        <p className="mb-3 ml-6">Request the deletion of your account and associated data by <a className="text-lime-500" href="mailto:devadmin@basicshq.com">contacting us</a> directly.</p>
                    </div>


                    <div className="mb-6">
                        <h2 className="text-2xl mb-3">Changes to This Privacy Policy</h2>
                        <p className="mb-3 ml-6">We may update this Privacy Policy from time to time to reflect changes in our practices or for other operational, legal, or regulatory reasons. We will notify users of any significant changes by updating the "Effective Date" at the top of this page.</p>
                    </div>

                    {/* <div className="mb-6">
                        <h2 className="text-2xl mb-3">Contact Us</h2>
                        <p className="mb-3 ml-6">If you have any questions, concerns, or requests regarding this Privacy Policy or your data, please contact us at:</p>
                        <p className="mb-3 ml-6">Email: [Your Support Email Address]</p>
                    </div> */}
                </div>
            </div>
        </div>
    )
}

export default PrivacyPage;