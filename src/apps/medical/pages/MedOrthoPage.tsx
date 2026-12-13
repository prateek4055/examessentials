import SEOHead from "@/components/SEOHead";
import MedOrthoLandingPage from "../../medortho/pages/MedOrthoLandingPage";

const MedOrthoPage = () => (
  <>
    <SEOHead
      title="Orthopedic Special Tests & Examination Library | MedOrtho"
      description="Explore orthopedic special tests by body region. Find examination procedures, interpretation, reference images and sources in the MedOrtho clinical library."
      canonical="/medortho"
      isInternational
      skipDefaultKeywords
      keywords="orthopedic special tests, physiotherapy assessment, musculoskeletal examination, 3D orthopedics, surgical instruments, fracture classifications, MedOrtho"
      structuredData={[
        {
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          "@id": "https://examessentials.in/medortho#library",
          name: "Orthopedic Special Tests & Examination Library | MedOrtho",
          description:
            "Explore orthopedic special tests by body region. Find examination procedures, interpretation, reference images and sources in the MedOrtho clinical library.",
          url: "https://examessentials.in/medortho",
          inLanguage: "en",
          mainEntity: {
            "@type": "ItemList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Shoulder", url: "https://examessentials.in/medortho/shoulder" },
              { "@type": "ListItem", position: 2, name: "Knee", url: "https://examessentials.in/medortho/knee" },
              { "@type": "ListItem", position: 3, name: "Hip", url: "https://examessentials.in/medortho/hip" },
              { "@type": "ListItem", position: 4, name: "Spine", url: "https://examessentials.in/medortho/spine" },
              { "@type": "ListItem", position: 5, name: "Elbow", url: "https://examessentials.in/medortho/elbow" },
              { "@type": "ListItem", position: 6, name: "Wrist & Hand", url: "https://examessentials.in/medortho/wrist-hand" },
              { "@type": "ListItem", position: 7, name: "Ankle & Foot", url: "https://examessentials.in/medortho/ankle-foot" },
              { "@type": "ListItem", position: 8, name: "Neurological", url: "https://examessentials.in/medortho/neurological" },
            ],
          },
        },
        {
          "@context": "https://schema.org",
          "@type": "MedicalWebPage",
          name: "MedOrtho Clinical Orthopedics Reference & Special Tests",
          url: "https://examessentials.in/medortho",
          specialty: {
            "@type": "MedicalSpecialty",
            name: "Orthopedic Surgery",
          },
          isAccessibleForFree: true,
          inLanguage: "en",
        },
      ]}
    />
    <MedOrthoLandingPage />
  </>
);

export default MedOrthoPage;
