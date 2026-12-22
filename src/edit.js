/**
 * WordPress dependencies
 */
import { __ } from "@wordpress/i18n";
import { useEffect, useRef } from "@wordpress/element";
import { useBlockProps, MediaUpload } from "@wordpress/block-editor";
import { Button } from "@wordpress/components";
import { select } from "@wordpress/data";
import { isEqual } from "lodash";

// Saved attributes come back from JSON, so compare through JSON too: keys holding
// `undefined` drop out and a freshly built but equal value counts as unchanged.
const isSameData = (next, current) =>
    isEqual(JSON.parse(JSON.stringify(next ?? null)), current ?? null);
/**
 * Internal dependencies
 */

const {
    duplicateBlockIdFix,
    DynamicInputValueHandler
} = window.EBTeamMemberControls;

import classnames from "classnames";

import Inspector from "./inspector";
import SocialLinks from "./components/social-links";
import Style from "./style";
import { DEFAULT_IMAGE_URL } from "./attributes";

export default function Edit(props) {
    const {
        attributes,
        setAttributes,
        className,
        clientId,
        isSelected,
    } = props;

    const {
        resOption,
        blockId,
        blockMeta,
        name,
        jobTitle,
        description,
        showDescs,
        imageUrl,
        imageId,
        showSocials,
        socialDetails,
        profilesOnly,
        socialInImage,
        showCSeparator,
        showSSeparator,
        icnEffect,
        classHook,
        hoverPreset,
        showDesignation,
        isContentOverlay,
        preset,
    } = attributes;

    //
    useEffect(() => {
        // Only write when a profile is actually expanded: setting an equal copy on every
        // load marked the post as edited, so opening the editor alone asked to save.
        if (socialDetails.some((profile) => profile.isExpanded)) {
            const newProfiles = socialDetails.map((profile) => ({
                ...profile,
                isExpanded: false,
            }));

            setAttributes({ socialDetails: newProfiles });
        }

        if (socialDetails.length > 0) return;

        const newSclDtails = [
            {
                title: "Facebook",
                icon: "fab fa-facebook-f",
                color: "#fff",
                bgColor: "#A0A8BD",
                link: "",
                linkOpenNewTab: false,
                isExpanded: false,
            },
            {
                title: "Twitter",
                icon: "fab fa-x-twitter",
                color: "#fff",
                bgColor: "#A0A8BD",
                link: "",
                linkOpenNewTab: false,
                isExpanded: false,
            },
            {
                title: "LinkedIn",
                icon: "fab fa-linkedin-in",
                color: "#fff",
                bgColor: "#A0A8BD",
                link: "",
                linkOpenNewTab: false,
                isExpanded: false,
            },
            {
                title: "YouTube",
                icon: "fab fa-youtube",
                color: "#fff",
                bgColor: "#A0A8BD",
                link: "",
                linkOpenNewTab: false,
                isExpanded: false,
            },
        ];

        setAttributes({ socialDetails: newSclDtails });
    }, []);

    //
    useEffect(() => {
        const newProfilesOnly = socialDetails.map(
            ({ title, icon, link, linkOpenNewTab }) => ({
                title,
                icon,
                link,
                linkOpenNewTab,
            })
        );

        // Skip an unchanged copy, which would mark the post as edited on load.
        if (!isSameData(newProfilesOnly, profilesOnly)) {
            setAttributes({ profilesOnly: newProfilesOnly });
        }
    }, [socialDetails]);



    // No blockId on first render means the block was just inserted (copies/duplicates keep theirs).
    const initialBlockId = useRef(blockId);

    useEffect(() => {
        // this codes is for creating a unique blockId for each block's unique className
        const BLOCK_PREFIX = "eb-team-member";
        duplicateBlockIdFix({
            BLOCK_PREFIX,
            blockId,
            setAttributes,
            select,
            clientId,
        });

        // Starting photo for a new block only, so a photo the user deleted stays deleted.
        if (!initialBlockId.current && imageUrl === undefined && DEFAULT_IMAGE_URL) {
            setAttributes({ imageUrl: DEFAULT_IMAGE_URL });
        }

        // Point the starting photo at this plugin's copy when it is Essential Blocks'
        // copy (a block made with EB) or the `undefinedassets/images/user.jpg` an
        // earlier build saved after reading another plugin's localize object.
        // A photo the user chose matches neither and is left alone.
        if (
            DEFAULT_IMAGE_URL &&
            imageUrl !== DEFAULT_IMAGE_URL &&
            (/essential-blocks.assets\/images\/user\.jpg/i.test(imageUrl || "") ||
                /^undefinedassets\/images\/user\.jpg$/.test(imageUrl || ""))
        ) {
            setAttributes({ imageUrl: DEFAULT_IMAGE_URL });
        }
    }, []);

    const blockProps = useBlockProps({
        className: classnames(className, `eb-guten-block-main-parent-wrapper`),
    });

    return (
        <>
            {isSelected && (
                <Inspector
                    attributes={attributes}
                    setAttributes={setAttributes}
                />
            )}
            <div {...blockProps}>
                <Style {...props} />
                <div
                    className={`eb-parent-wrapper eb-parent-${blockId} ${classHook}`}
                >
                    <div className={`${blockId} eb-team-wrapper ${preset} ${preset === 'new-preset3' ? hoverPreset : ''} ${preset === 'preset3' && isContentOverlay ? 'content-overlay' : ''}  `}>
                        <div className="eb-team-inner">
                            <div className="eb-team-member-image">
                                <MediaUpload
                                    onSelect={({ id, url }) =>
                                        setAttributes({
                                            imageUrl: url,
                                            imageId: id,
                                        })
                                    }
                                    type="image"
                                    value={imageId}
                                    render={({ open }) => {
                                        if (!imageUrl) {
                                            return (
                                                <Button
                                                    className="eb-infobox-img-btn components-button"
                                                    label={__(
                                                        "Upload Image",
                                                        "team-member-block"
                                                    )}
                                                    icon="format-image"
                                                    onClick={open}
                                                />
                                            );
                                        } else {
                                            return (
                                                <img
                                                    className="eb-team-member-avatar"
                                                    alt="member"
                                                    src={imageUrl}
                                                />
                                            );
                                        }
                                    }}
                                />
                                {socialInImage && showSocials && (
                                    <SocialLinks
                                        socialDetails={profilesOnly}
                                        isEditor
                                        icnEffect={icnEffect}
                                        preset={preset}
                                    />
                                )}

                                {preset === 'new-preset1' && showDesignation && (
                                    <DynamicInputValueHandler
                                        value={jobTitle}
                                        tagName="h4"
                                        className="eb-team-member-job-title"
                                        onChange={(jobTitle) =>
                                            setAttributes({
                                                jobTitle,
                                            })
                                        }
                                        readOnly={true}
                                    />
                                )}
                            </div>
                            <div className="eb-team-member-contents">
                                {(preset === 'new-preset1' || preset === 'new-preset2' || preset === 'new-preset3') && (
                                    <div className="eb-team-member-contents-inner">
                                        <div className="eb-team-member-texts">
                                            <DynamicInputValueHandler
                                                value={name}
                                                tagName="h3"
                                                className="eb-team-member-name"
                                                onChange={(name) =>
                                                    setAttributes({
                                                        name,
                                                    })
                                                }
                                                readOnly={true}
                                            />
                                            {preset != 'new-preset1' && showDesignation && (
                                                <DynamicInputValueHandler
                                                    value={jobTitle}
                                                    tagName="h4"
                                                    className="eb-team-member-job-title"
                                                    onChange={(jobTitle) =>
                                                        setAttributes({
                                                            jobTitle,
                                                        })
                                                    }
                                                    readOnly={true}
                                                />
                                            )}
                                            {showCSeparator && (
                                                <hr className="eb-team-member-content-separator" />
                                            )}
                                            {showDescs && (
                                                <DynamicInputValueHandler
                                                    value={description}
                                                    tagName="p"
                                                    className="eb-team-member-description"
                                                    onChange={(description) =>
                                                        setAttributes({
                                                            description,
                                                        })
                                                    }
                                                    readOnly={true}
                                                />
                                            )}
                                        </div>
                                        {!socialInImage && showSocials && (
                                            <>
                                                {showSSeparator && (
                                                    <hr className="eb-team-member-social-separator" />
                                                )}
                                                <SocialLinks
                                                    socialDetails={profilesOnly}
                                                    isEditor
                                                    icnEffect={icnEffect}
                                                    preset={preset}
                                                />
                                            </>
                                        )}
                                    </div>
                                )}

                                {(preset != 'new-preset1' && preset != 'new-preset2' && preset != 'new-preset3') && (
                                    <>
                                        <div className="eb-team-member-texts">
                                            <DynamicInputValueHandler
                                                value={name}
                                                tagName="h3"
                                                className="eb-team-member-name"
                                                onChange={(name) =>
                                                    setAttributes({
                                                        name,
                                                    })
                                                }
                                                readOnly={true}
                                            />
                                            {preset != 'new-preset1' && showDesignation && (
                                                <DynamicInputValueHandler
                                                    value={jobTitle}
                                                    tagName="h4"
                                                    className="eb-team-member-job-title"
                                                    onChange={(jobTitle) =>
                                                        setAttributes({
                                                            jobTitle,
                                                        })
                                                    }
                                                    readOnly={true}
                                                />
                                            )}

                                            {showCSeparator && (
                                                <hr className="eb-team-member-content-separator" />
                                            )}

                                            {showDescs && (
                                                <DynamicInputValueHandler
                                                    value={description}
                                                    tagName="p"
                                                    className="eb-team-member-description"
                                                    onChange={(description) =>
                                                        setAttributes({
                                                            description,
                                                        })
                                                    }
                                                    readOnly={true}
                                                />
                                            )}
                                        </div>
                                        {!socialInImage && showSocials && (
                                            <>
                                                {showSSeparator && (
                                                    <hr className="eb-team-member-social-separator" />
                                                )}
                                                <SocialLinks
                                                    socialDetails={profilesOnly}
                                                    isEditor
                                                    icnEffect={icnEffect}
                                                    preset={preset}
                                                />
                                            </>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
