# FHDportal Docker Demonstrator

This standalone demonstrator application showcases the Federated Human Data (FHD) web portal for dataset submission to a Federated European Genome-Phenome Archive (FEGA) node. It was initially developed by the SIB Swiss Institute of Bioinformatics for the Swiss FEGA node.

**Contents**

${toc}

***

## Prerequisites

- Docker and Docker Compose installed on your system
- Basic familiarity with Docker commands

***

## Getting Started

1. **Clone the repository:**

```bash
git clone https://github.com/sib-swiss/fhdportal-docker.git
cd fhdportal-docker
```

2. **Build and start the Docker containers:**
To run in the foreground:

```bash
docker-compose up --build
```

To run in the background (detached mode):

```bash
docker-compose up --build -d
```

3. **Open the portal in your browser:**
[http://localhost:5173](http://localhost:5173)

***

## User Tutorial

### Register and Setup Roles

1. Navigate to the **Submitter Portal**.![figure1](./assets/figure1.png)
2. Click the **Register** link at the bottom of the page.![figure2](./assets/figure2.png)
3. Complete the registration form. (You may leave `SSH Public Key` and `C4GH Public Key` empty initially.)![figure3](./assets/figure3.png)
4. After registering, request the **Submitter Role** by clicking the corresponding button. A green confirmation message will appear.
5. *(In production mode)* This request sends an email to the FEGA helpdesk. This demonstrator uses [MailHog](http://localhost:8025) as a fake mail server for testing. Check the inbox at [http://localhost:8025](http://localhost:8025).![figure4](./assets/figure4.png)

### Admin Setup for Role Management

6. A **fega-admin** account must exist to manage roles. For initial setup, use the Keycloak admin interface:
    - Access Keycloak at [http://localhost:8080](http://localhost:8080)
    - Log in with default credentials:
        - Username: `admin`
        - Password: `password`
7. In Keycloak:
    - Select **Manage Realms** then click on **fhdportal**.![figure5](./assets/figure5.png)
    - Go to **Users** and select your username.![figure6](./assets/figure6.png)
    - Go to **Role Mapping**, click **Assign Role** → **Realm Roles**, choose **admin-fega**, and click **Assign**.![figure7](./assets/figure7.png)
8. Return to the FHDportal ([http://localhost:5173](http://localhost:5173)) and reload the page.
9. You should now see an **Admin** → **Users** menu. Use it to toggle the **Submitter** role for your user. ![figure8](./assets/figure8.png)

### SSH Key Registration

10. Return to the **Submitter Portal** and reload the page.
11. Register your SSH public key. (*Note: SSH keys are not used in this demonstrator but are required in production for Secure Data Archive authentication.*)![figure9](./assets/figure9.png)
12. Reload the page to reveal the submission button.
13. Click **Submit a New Study** to start your dataset submission.

***

## Importing Encrypted Files into Secure Data Archive (SDA-Inbox)

14. In this demonstrator, encrypted files (*.c4gh) must be manually copied into subdirectories within the `sda-inbox` directory.

15. Create an inbox directory named after your registered email:

```bash
cd sda-inbox
mkdir your.email@example.com
```

16. Copy or move your `*.c4gh` files into this inbox:

```bash
cd your.email@example.com
cp ../../fhdportal-example/RCC/files/*.c4gh .
```

17. A cron job running every minute scans these directories and updates the FHDportal database accordingly. **Wait one minute before proceeding.**

***

## Register a submission with a submission bundle: the FEGA CLI tool

Instead of the input forms, a complete metadata submission can be uploaded in one go as a **submission bundle**: a ZIP archive made of one TSV table per type of resource and a `manifest.yaml` file that maps each table to its type. This section explains what each table describes and how the tables refer to each other. The examples describe a fictitious cancer study: the exome and RNA sequencing of two colorectal cancer patients (`patient1`, `patient2`), with their clinical data in OMOP format. Only the main columns are shown.

### How the tables fit together

```text
Study ── Samples ──┐
                   ├── Runs ─────────┐            (sequencing reads: FASTQ files)
Experiments ───────┤                 ├── Datasets   <- what the DAC and the users see
                   └── Analyses ─────┘            (results: CRAM, VCF, counts, clinical data)
```



| Table | Describes | Typical files |
| ----- | --------- | ------------- |
| **Study** | The whole scientific study | none |
| **Samples** | The biospecimens, with a minimal description of the subject | none |
| **Experiments** | The sequencing protocol: library, instrument | none |
| **Runs** | The sequencing runs: the place where the raw files meet a sample and an experiment | FASTQ (or unaligned BAM/CRAM) |
| **Analyses** | The bioinformatics analyses made on one or several samples, and the phenotypes | CRAM/BAM, VCF, counts, clinical data |
| **Datasets** | The groups of runs and analyses that are released and requested together | none |

Rules that apply to every table:

- **Tables refer to each other by title.** A run names its sample by the **title** of the sample, its experiment by the title of the experiment, and a dataset names its runs and analyses by their titles. The title of a resource must be unique in the table. (For a sample, use the same text as **alias** and **title**.)
- **Several values in one cell are separated by `;`**, for example the two FASTQ files of a paired-end run.
- **Files are named, not included.** A cell of a `files` column holds the names of files that you have already encrypted and uploaded to the SDA inbox, *including the `.c4gh` extension*. The files must be listed in **My Uploaded Files** before you upload the bundle (see *Encrypt and upload files on the secure data archive*).
- **The TSV files are not encrypted.** Never write anything that identifies a patient in them. Use pseudonyms (`patient1`) as subject identifiers. Sensitive data belongs in encrypted files (see the analysis of type *sample phenotype* below).
- Columns with a list of accepted terms (library strategy, instrument, genome...) are described in the [metadata schemas](/metadata) and by the command `fega document`.

### 1. Study

One row: the full scientific study. `studies.tsv`

| title | type | description |
| ----- | ---- | ----------- |
| Colorectal cancer demo study | Cancer Genomics | Exome and RNA sequencing of the tumour and the matched germline of two colorectal cancer patients, with their clinical data in OMOP format. |

### 2. Samples

One row per biospecimen *as it was sequenced*: when the DNA and the RNA of a tumour are sequenced, they are two samples. Describe the subject with the minimal information: `subject_id` is the pseudonym of the patient and links the samples of the same patient. `samples.tsv`

| alias | title | subject_id | case_control | organism_part | biological_sex | phenotype |
| ----- | ----- | ---------- | ------------ | ------------- | -------------- | --------- |
| patient1-germline-dna | patient1-germline-dna | patient1 | control | Blood | female | Colorectal adenocarcinoma |
| patient1-tumor-dna | patient1-tumor-dna | patient1 | case | Sigmoid colon | female | Colorectal adenocarcinoma |
| patient1-tumor-rna | patient1-tumor-rna | patient1 | case | Sigmoid colon | female | Colorectal adenocarcinoma |
| patient2-germline-dna | patient2-germline-dna | patient2 | control | Blood | male | Colorectal adenocarcinoma |
| ... | | | | | | |

Use `case_control` to tell the tumour (case) from its matched germline (control).

### 3. Experiments

One row per sequencing protocol, shared by all the samples sequenced with it. `molecular_experiments.tsv`

| title | library_strategy | library_source | library_selection | library_layout | instrument_model_id |
| ----- | ---------------- | -------------- | ----------------- | -------------- | ------------------- |
| exome-sequencing | WXS | GENOMIC | Hybrid Selection | PAIRED | ILLUMINA: Illumina NovaSeq 6000 |
| rna-sequencing | RNA-Seq | TRANSCRIPTOMIC | PolyA | PAIRED | ILLUMINA: Illumina NovaSeq 6000 |

### 4. Runs

One row per sequencing run of one sample with one experiment. The raw read files are attached here. `molecular_runs.tsv`

| title | experiment | sample | files | file_type |
| ----- | ---------- | ------ | ----- | --------- |
| patient1-tumor-dna-run | exome-sequencing | patient1-tumor-dna | patient1-tumor-dna_R1.fastq.gz.c4gh;patient1-tumor-dna_R2.fastq.gz.c4gh | fastq |
| patient1-tumor-rna-run | rna-sequencing | patient1-tumor-rna | patient1-tumor-rna_R1.fastq.gz.c4gh;patient1-tumor-rna_R2.fastq.gz.c4gh | fastq |
| ... | | | | |

### 5. Analyses

An analysis describes what was computed from the data and holds the resulting files. It can be linked to **one or several samples**. The type of the analysis tells what kind of result it is:

| `analysis_type` | Use it for | Files |
| --------------- | ---------- | ----- |
| `REFERENCE ALIGNMENT` | Mapping the reads to a reference genome | CRAM, BAM |
| `SEQUENCE VARIATION` | Variant calling | VCF |
| `SAMPLE PHENOTYPE` | Anything that describes the samples or the patients: gene-level counts, clinical data | `counts.txt`, clinical tables |

`molecular_analyses.tsv`

| title | analysis_type | files | samples | experiments | platform |
| ----- | ------------- | ----- | ------- | ----------- | -------- |
| patient1-tumor-dna-alignment | REFERENCE ALIGNMENT | patient1-tumor-dna.cram.c4gh | patient1-tumor-dna | exome-sequencing | BWA-MEM2 2.2.1 |
| patient1-somatic-variants | SEQUENCE VARIATION | patient1-somatic.vcf.gz.c4gh | patient1-tumor-dna;patient1-germline-dna | exome-sequencing | GATK Mutect2 4.5 |
| patient1-tumor-rna-gene-counts | SAMPLE PHENOTYPE | patient1-tumor-rna-gene-counts.txt.c4gh | patient1-tumor-rna | rna-sequencing | STAR 2.7.11 + featureCounts 2.0 |
| ... | | | | | |

Notice that the variant calling is linked to *two* samples: the tumour and its germline control. The columns `genome_id` (the reference genome, for example `GRCh38.p14: GCA_000001405.29`), `experiment_types` and `description` are required as well.

#### Example: clinical data in OMOP format (sample phenotype)

An analysis of type `SAMPLE PHENOTYPE` is the place where **sensitive clinical data** are linked to the samples. The portal does not read these files: they are encrypted and uploaded like the sequencing files, stay in the secure archive, and can only be downloaded by users approved by the Data Access Committee. Any format is accepted. Here the clinical data of the study are exported as [OMOP Common Data Model](https://www.ohdsi.org/data-standardization/) tables, as CSV files. **One analysis covers the whole study**: it is linked to all its samples.

The OMOP tables of this fictitious study (a minimal extract, one file per table):

`person.csv.c4gh`

| person_id | gender_concept_id | year_of_birth | person_source_value |
| --------- | ----------------- | ------------- | ------------------- |
| 1 | 8532 | 1958 | patient1 |
| 2 | 8507 | 1964 | patient2 |

`condition_occurrence.csv.c4gh`

| condition_occurrence_id | person_id | condition_concept_id | condition_start_date | condition_source_value |
| ----------------------- | --------- | -------------------- | -------------------- | ---------------------- |
| 1 | 1 | 0 | 2024-02-12 | Adenocarcinoma of sigmoid colon, stage III |
| 2 | 2 | 0 | 2024-05-03 | Adenocarcinoma of sigmoid colon, stage II |

`drug_exposure.csv.c4gh`, `measurement.csv.c4gh` and `observation_period.csv.c4gh` follow the same pattern (chemotherapy cycles, CEA blood levels, follow-up period).

Put the subject identifier of the samples (`patient1`) in `person_source_value`: it lets the users of the data join the clinical rows to the samples. (This is a recommendation: the portal does not check the content of the files.)

The bundle describes all the tables as **one analysis**:

| title | analysis_type | files | samples | platform | experiment_types |
| ----- | ------------- | ----- | ------- | -------- | ---------------- |
| clinical-data-omop | SAMPLE PHENOTYPE | person.csv.c4gh;observation_period.csv.c4gh;condition_occurrence.csv.c4gh;drug_exposure.csv.c4gh;measurement.csv.c4gh | patient1-germline-dna;patient1-tumor-dna;patient1-tumor-rna;patient2-germline-dna;... (all the samples) | OMOP CDM v5.4 | Curation |

Tips:

- Choose file names that are specific to your study (`colorectal_person.csv`, ...) if you upload several cohorts: every file name must be unique in your inbox.
- `genome_id` is required for every analysis, even this one: give the reference genome used for the samples of the study.
- If the clinical data need stricter access rules than the sequencing data, put this analysis in a dataset of its own (next section) and give that dataset its own policy.

### 6. Datasets

A dataset is the unit that is released to the catalogue and that users request access to. It groups runs and analyses, and it is the object that receives a **data access policy** (see below). `datasets.tsv`

| title | dataset_types | runs | analyses | released_date |
| ----- | ------------- | ---- | -------- | ------------- |
| colorectal-exome-dataset | Exome sequencing;Genomic variant calling;Phenotype information | patient1-germline-dna-run;patient1-tumor-dna-run;... | patient1-tumor-dna-alignment;patient1-somatic-variants;...;clinical-data-omop | 2027-06-01 |
| colorectal-transcriptome-dataset | Transcriptome profiling by high-throughput sequencing | patient1-tumor-rna-run;patient2-tumor-rna-run | patient1-tumor-rna-gene-counts;patient2-tumor-rna-gene-counts | 2027-06-01 |

`description` is required. `released_date` is the date from which the dataset is visible in the catalogue once the submission is approved.

### Create, validate and upload the bundle

The tables of this section are available as a ready-to-use bundle: [colorectal-demo.zip](/colorectal-demo.zip). Unzip it to start from a working example, or to try `fega validate` before filling in your own tables.

1. Install the FEGA command line tool: see [**Documentation > CLI**](/cli).

2. Download the latest schemas and the empty tables (`studies.tsv`, `samples.tsv`, `molecular_experiments.tsv`, `molecular_runs.tsv`, `molecular_analyses.tsv`, `datasets.tsv`):

   ```bash
   fega update
   fega template -o templates.zip
   ```

   Unzip the templates and fill them in as described above. Keep the file names of the templates. The templates `image_*.tsv` are for imaging data.

3. From the folder that contains your tables, create the manifest, `manifest.yaml`, which maps each table to its type from its file name:

   ```bash
   fega bundle .
   ```

4. Check the tables and their links. Fix every error reported (the line and the column are given) and run it again until it passes. This check does not look for your files in the inbox: they are looked for when the bundle is uploaded.

   ```bash
   fega validate .
   ```

   Once it passes, create the ZIP archive:

   ```bash
   fega bundle -a -o colorectal-demo.zip .
   ```

5. Open [My Submissions](/submissions), click **+ New Submission**, choose the **Full Submission With Study Package** tab and upload the ZIP archive.

   ![Submit Full Study Package](./assets/study-package-upload.png)

6. If the upload succeeds, a green message is displayed and several tabs let you explore the created resources. If it fails, a red message lists the errors per file: correct the tables, recreate the bundle and upload it again.

   **Caution**: Existing resources of the current study with an identical title will be overwritten.

### Common mistakes

| Message or symptom | Cause |
| ------------------ | ----- |
| `Foreign key constraint violation: (sample) = (...) not found in Sample.(title)` | The run names a sample that is not in `samples.tsv`, or spells it differently. Links use the **title**. |
| `The data should match one item from enum` | The value is not one of the accepted terms (library strategy, instrument, dataset type, ...). Check the [metadata schemas](/metadata). |
| `The required properties (...) are missing` | A required column is empty (for example `genome_id`, `platform` or `description` of an analysis). |
| `At least one referenced resource couldn't be linked`, with `SdaFile: <name> doesn't exist...` | A name in a `files` column is not an uploaded file: wrong spelling, missing `.c4gh` extension, or the file is not yet listed in **My Uploaded Files**. The same message appears when a run, analysis or dataset names a title that does not exist. |
| Warnings after the upload: *is not used by any run or analysis*, *is not included in any dataset*, *is not linked to any dataset* | A sample or experiment that no run or analysis uses, a run that is in no dataset, or a file that no run or analysis uses. Attach it or remove it before the submission. |

***

## Batch Submission Process

15. Click on **Large Submissions in Batch**.
16. Upload the example bundle `RCC.zip`.
17. After validation, click **Close**.![figure10](./assets/figure10.png)
18. Explore your submission across the tabs: **Study, Samples, Experiments, Runs, Analyses, Datasets**.

***

## Completing the Submission

19. On the **Datasets** tab, associate a **Policy** for each dataset:
    - Click the **POLICY** button.
    - Select **Test Policy FHD** and click **Set Policy**.
    *(Note: In FEGA production, a separate DAC portal handles Policies. Here, a fake REST API serves this function.)*
20. Once policies are set for all datasets, a **Submit Study...** button will appear.
21. Click it to submit and confirm your study.
22. Submission approval occurs automatically within one minute (production mode uses DAC portal for approval).
23. Reload the page; the dataset status should update to **published**.

***

## Viewing Submissions

24. Go to **Catalogue** → **Studies/Cohorts** to find your submission listed.![figure11](./assets/figure11.png)
25. Click your submission to view detailed information.![figure12](./assets/figure12.png)

## Access request

While ideally, the access request is managed by a Data Access Committee portal, a minimal access request is available as a demonstrator.

26. Click on **Request Access...** 
    ![figure13](./assets/figure13.png)

27. Fill in the form. Provide a C4GH public key. It will be stored in the Keycloak account of the user. Click on **Send Request**
    ![figure14](./assets/figure14.png)
28. An email in sent to a DAC email address. Navigate to http://localhost:8025
    ![image-20260304142512066](./assets/figure15.png)
29. As administrator of FHDportal, click on **ADMIN -> Dataset Requests** at the bottom of the left navigation menu. All requests are listed and can be **approved** or **rejected**. 
    ![image-20260304142826680](./assets/figure16.png)
30. The requester follows the request in **My Dataset Downloads**. Once the request is approved, this page also offers the button **metadata (TSV)**: it downloads a ZIP archive with the metadata of the dataset, one tab-separated file per type of resource (`studies.tsv`, `datasets.tsv`, `samples.tsv`, `molecular_experiments.tsv`, `molecular_runs.tsv`, `molecular_analyses.tsv`, `files.tsv`, and the `image_` tables for image datasets). The resources are linked by their public ids. Several values in a cell are separated by `;`. The archive can be opened in a spreadsheet or read by a script.
