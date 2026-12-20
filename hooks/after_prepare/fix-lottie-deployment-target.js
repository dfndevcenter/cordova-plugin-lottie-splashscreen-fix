const fs = require('fs');
const path = require('path');

module.exports = function (context) {
    const podfilePath = path.join(
        context.opts.projectRoot,
        'platforms',
        'ios',
        'Podfile'
    );

    if (!fs.existsSync(podfilePath)) {
        throw new Error('Lottie: Podfile not found.');
    }

    let podfile = fs.readFileSync(podfilePath, 'utf8');

    const marker = '# LOTTIE_IOS_DEPLOYMENT_TARGET_FIX';

    if (podfile.includes(marker)) {
        return;
    }

    podfile += `

post_install do |installer|
    ${marker}
    installer.pods_project.targets.each do |target|
        if ['lottie-ios', 'lottie-ios-LottiePrivacyInfo'].include?(target.name)
            target.build_configurations.each do |config|
                config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = '15.0'
            end
        end
    end
end
`;

    fs.writeFileSync(podfilePath, podfile, 'utf8');

    console.log('Lottie: deployment target override added.');
};