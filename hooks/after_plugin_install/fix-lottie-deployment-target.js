const fs = require('fs');
const path = require('path');

module.exports = function (context) {
    const projectRoot = context.opts.projectRoot;
    const podfilePath = path.join(
        projectRoot,
        'platforms',
        'ios',
        'Podfile'
    );

    if (!fs.existsSync(podfilePath)) {
        console.log('Lottie fix: Podfile not found. Skipping.');
        return;
    }

    let podfile = fs.readFileSync(podfilePath, 'utf8');

    const marker = '# LOTTIE_IOS_DEPLOYMENT_TARGET_FIX';

    if (podfile.includes(marker)) {
        console.log('Lottie deployment target fix already exists.');
        return;
    }

    const fix = `
    ${marker}
    installer.pods_project.targets.each do |target|
        if ['lottie-ios', 'lottie-ios-LottiePrivacyInfo'].include?(target.name)
            target.build_configurations.each do |config|
                config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = '15.0'
            end
        end
    end
`;

    const postInstallRegex = /post_install do \|installer\|/;

    if (!postInstallRegex.test(podfile)) {
        console.error('Lottie fix: post_install block not found.');
        return;
    }

    podfile = podfile.replace(
        postInstallRegex,
        match => `${match}\n${fix}`
    );

    fs.writeFileSync(podfilePath, podfile, 'utf8');

    console.log('Lottie deployment target fixed to iOS 15.0.');
};